// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useLayoutEffect, useReducer, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon } from "../design/icons";
import { forceStates } from "./forceStates";
import { colorGroups, radii, spaces, textSizes, toHex, toPx } from "./tokens";

const THEMES = [
  { id: "nvidia", label: "Dark" },
  { id: "nvidia-light", label: "Light" },
  { id: "nvidia-retro", label: "Retro" },
];

/** One token: a sample drawn with it, its name, and the value the browser computed in this column. */
function Token({ name, kind, property, format, children }: {
  name: string; kind: string; property: "backgroundColor" | "fontSize" | "width" | "borderTopLeftRadius";
  format: (value: string) => string; children?: ReactNode;
}) {
  const sample = useRef<HTMLSpanElement>(null);
  const value = useRef<HTMLSpanElement>(null);
  // Runs on every render: the gallery renders again when the styles or the root font size may have changed.
  useLayoutEffect(() => {
    if (sample.current && value.current) value.current.textContent = format(getComputedStyle(sample.current)[property]);
  });
  return <li className={`gallery-token gallery-token--${kind}`}>
    <span ref={sample} className="gallery-token__sample" aria-hidden="true"
      style={{ [property]: `var(${name})` } as CSSProperties}>{children}</span>
    <code>{name}</code>
    <span ref={value} className="gallery-token__value" />
  </li>;
}

function Colors() {
  return <>{colorGroups.map(({ title, tokens }) => <div key={title}>
    <h4>{title}</h4>
    <ul>{tokens.map(name => <Token key={name} name={name} kind="color" property="backgroundColor" format={toHex} />)}</ul>
  </div>)}</>;
}

function TypeScale() {
  return <ul>{textSizes.map(name =>
    <Token key={name} name={name} kind="text" property="fontSize" format={toPx}>Pulse</Token>)}</ul>;
}

function Spacing() {
  return <ul>{spaces.map(name => <Token key={name} name={name} kind="space" property="width" format={toPx} />)}</ul>;
}

function Radii() {
  return <ul>{radii.map(name =>
    <Token key={name} name={name} kind="radius" property="borderTopLeftRadius" format={toPx} />)}</ul>;
}

const BUTTONS = [
  { title: "Primary", className: "pl-button pl-button--primary", label: "Compile", busy: "Compiling…" },
  { title: "Secondary", className: "pl-button", label: "Reproduce", busy: "Starting…" },
];

function Sample({ state, children }: { state: string; children: ReactNode }) {
  return <div className="gallery-state">{children}<span>{state}</span></div>;
}

function Buttons() {
  return <>
    {BUTTONS.map(({ title, className, label, busy }) => <div key={title}>
      <h4>{title}</h4>
      <div className="gallery-states">
        <Sample state="default"><button type="button" className={className}>{label}</button></Sample>
        <Sample state="hover"><button type="button" className={className} data-force="hover">{label}</button></Sample>
        <Sample state="focus-visible"><button type="button" className={className} data-force="focus-visible">{label}</button></Sample>
        <Sample state="disabled"><button type="button" className={className} disabled>{label}</button></Sample>
        {/* The app shows busy as a disabled button with a new label. */}
        <Sample state="busy"><button type="button" className={className} disabled>{busy}</button></Sample>
      </div>
    </div>)}
    <div>
      <h4>Icon</h4>
      <div className="gallery-states">
        <Sample state="default"><IconButton /></Sample>
        <Sample state="hover"><IconButton data-force="hover" /></Sample>
        <Sample state="focus-visible"><IconButton data-force="focus-visible" /></Sample>
        <Sample state="disabled"><IconButton disabled /></Sample>
        <Sample state="expanded"><IconButton aria-expanded /></Sample>
      </div>
    </div>
  </>;
}

function IconButton(props: { disabled?: boolean; "aria-expanded"?: boolean; "data-force"?: string }) {
  return <button type="button" className="pl-icon-button" aria-label="Settings" {...props}><Icon name="settings" /></button>;
}

const SECTIONS = [
  { title: "Color", Content: Colors },
  { title: "Type scale", Content: TypeScale },
  { title: "Spacing", Content: Spacing },
  { title: "Radii", Content: Radii },
  { title: "Buttons", Content: Buttons },
];

export default function Gallery() {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    const update = () => {
      for (const sheet of Array.from(document.styleSheets)) forceStates(sheet.cssRules);
      refresh();
    };
    update();
    window.addEventListener("resize", refresh);
    import.meta.hot?.on("vite:afterUpdate", update);
    return () => {
      window.removeEventListener("resize", refresh);
      // Vitest's stand-in for the hot API has no off().
      import.meta.hot?.off?.("vite:afterUpdate", update);
    };
  }, []);

  return <main className="gallery">
    <h1>Component gallery</h1>
    <p>Design tokens and shared components in every theme. Values are the ones the browser computes at this window size.</p>
    {SECTIONS.map(({ title, Content }) => <section key={title} aria-label={title}>
      <h2>{title}</h2>
      <div className="gallery-columns">
        {THEMES.map(({ id, label }) => <div key={id} className="gallery-column" data-theme={id} role="group" aria-label={label}>
          <h3>{label}</h3>
          <Content />
        </div>)}
      </div>
    </section>)}
  </main>;
}

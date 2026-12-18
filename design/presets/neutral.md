---
name: Neutral dense
description: A dense, quiet, neutral look for internal tools, with one blue accent used only where a person acts.
colors:
  background: '#ffffff'
  foreground: '#171717'
  card: '#ffffff'
  card-foreground: '#171717'
  popover: '#ffffff'
  popover-foreground: '#171717'
  primary: '#1d4ed8'
  primary-foreground: '#ffffff'
  secondary: '#f1f1f0'
  secondary-foreground: '#171717'
  muted: '#f5f5f4'
  muted-foreground: '#5c5c59'
  accent: '#e8eefc'
  accent-foreground: '#1a3fb4'
  destructive: '#b42318'
  destructive-foreground: '#ffffff'
  warning: '#8a5200'
  warning-foreground: '#fff4dc'
  success: '#1d7a3e'
  success-foreground: '#ffffff'
  border: '#e3e3e0'
  input: '#c6c6c2'
  ring: '#1d4ed8'
  chart-1: '#1d4ed8'
  chart-2: '#8a5200'
  chart-3: '#1d7a3e'
  chart-4: '#b42318'
  chart-5: '#5c5c59'
  dark-background: '#171717'
  dark-foreground: '#eeeeeb'
  dark-card: '#1c1c1c'
  dark-card-foreground: '#eeeeeb'
  dark-popover: '#1c1c1c'
  dark-popover-foreground: '#eeeeeb'
  dark-primary: '#8aa6ff'
  dark-primary-foreground: '#0b1533'
  dark-secondary: '#262626'
  dark-secondary-foreground: '#eeeeeb'
  dark-muted: '#222222'
  dark-muted-foreground: '#a2a29e'
  dark-accent: '#1d2440'
  dark-accent-foreground: '#c9d6ff'
  dark-destructive: '#ff8a80'
  dark-destructive-foreground: '#2b0a07'
  dark-warning: '#f0b45a'
  dark-warning-foreground: '#2a1a00'
  dark-success: '#6fd08c'
  dark-success-foreground: '#07220f'
  dark-border: '#2d2d2d'
  dark-input: '#404040'
  dark-ring: '#8aa6ff'
  dark-chart-1: '#8aa6ff'
  dark-chart-2: '#f0b45a'
  dark-chart-3: '#6fd08c'
  dark-chart-4: '#ff8a80'
  dark-chart-5: '#a2a29e'
typography:
  body:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '13px'
    fontWeight: 400
    lineHeight: 1.4
  heading:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '14px'
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '20px'
    fontWeight: 600
    lineHeight: 1.2
  mono:
    fontFamily: 'ui-monospace, SFMono-Regular, monospace'
    fontSize: '12px'
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: '2px'
  md: '4px'
  lg: '6px'
spacing:
  control: '30px'
  row: '32px'
  gutter: '24px'
  sidebar: '208px'
components:
  surface:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
  card:
    backgroundColor: '{colors.card}'
    textColor: '{colors.card-foreground}'
  popover:
    backgroundColor: '{colors.popover}'
    textColor: '{colors.popover-foreground}'
  primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
  secondary:
    backgroundColor: '{colors.secondary}'
    textColor: '{colors.secondary-foreground}'
  muted:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.muted-foreground}'
  accent:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.accent-foreground}'
  destructive:
    backgroundColor: '{colors.destructive}'
    textColor: '{colors.destructive-foreground}'
  warning:
    backgroundColor: '{colors.warning}'
    textColor: '{colors.warning-foreground}'
  success:
    backgroundColor: '{colors.success}'
    textColor: '{colors.success-foreground}'
  surface-dark:
    backgroundColor: '{colors.dark-background}'
    textColor: '{colors.dark-foreground}'
  card-dark:
    backgroundColor: '{colors.dark-card}'
    textColor: '{colors.dark-card-foreground}'
  popover-dark:
    backgroundColor: '{colors.dark-popover}'
    textColor: '{colors.dark-popover-foreground}'
  primary-dark:
    backgroundColor: '{colors.dark-primary}'
    textColor: '{colors.dark-primary-foreground}'
  secondary-dark:
    backgroundColor: '{colors.dark-secondary}'
    textColor: '{colors.dark-secondary-foreground}'
  muted-dark:
    backgroundColor: '{colors.dark-muted}'
    textColor: '{colors.dark-muted-foreground}'
  accent-dark:
    backgroundColor: '{colors.dark-accent}'
    textColor: '{colors.dark-accent-foreground}'
  destructive-dark:
    backgroundColor: '{colors.dark-destructive}'
    textColor: '{colors.dark-destructive-foreground}'
  warning-dark:
    backgroundColor: '{colors.dark-warning}'
    textColor: '{colors.dark-warning-foreground}'
  success-dark:
    backgroundColor: '{colors.dark-success}'
    textColor: '{colors.dark-success-foreground}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    rounded: '{rounded.md}'
    height: '{spacing.control}'
    padding: '0 12px'
  input:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.md}'
    height: '{spacing.control}'
    padding: '0 8px'
---

# Design System: Neutral dense

## Overview

A compact, quiet look for tools people use all day.
Controls are 30 px high, table rows 32 px, body text 13 px.
One blue accent marks where a person acts; amber, red and green appear only for warnings, errors and success.

## Colors

Neutral greys carry the layout; colour only means something.
Every colour has a dark twin named with a `dark-` prefix, and `pnpm design` turns both into the theme.

## Typography

System sans for everything, system mono for ids and codes.

## Layout

A 208 px sidebar, a 24 px page gutter and dense tables.

## Do's and Don'ts

- Do use theme tokens such as `bg-background` and `text-muted-foreground`.
- Don't write a hex colour or a Tailwind palette class such as `bg-blue-500`.

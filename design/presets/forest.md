---
name: Forest comfortable
description: A roomier, softly rounded look with a deep green accent and a serif heading face.
colors:
  background: '#f7f5ef'
  foreground: '#1f2a24'
  card: '#ffffff'
  card-foreground: '#171717'
  popover: '#ffffff'
  popover-foreground: '#171717'
  primary: '#1b5e3b'
  primary-foreground: '#ffffff'
  secondary: '#ebe8dd'
  secondary-foreground: '#171717'
  muted: '#efece2'
  muted-foreground: '#59635c'
  accent: '#dfeee5'
  accent-foreground: '#14452b'
  destructive: '#b42318'
  destructive-foreground: '#ffffff'
  warning: '#8a5200'
  warning-foreground: '#fff4dc'
  success: '#1d7a3e'
  success-foreground: '#ffffff'
  border: '#dcd8c8'
  input: '#bdb8a4'
  ring: '#1b5e3b'
  chart-1: '#1b5e3b'
  chart-2: '#8a5200'
  chart-3: '#1d7a3e'
  chart-4: '#b42318'
  chart-5: '#5c5c59'
  dark-background: '#141a16'
  dark-foreground: '#eeeeeb'
  dark-card: '#1c1c1c'
  dark-card-foreground: '#eeeeeb'
  dark-popover: '#1c1c1c'
  dark-popover-foreground: '#eeeeeb'
  dark-primary: '#7fd1a3'
  dark-primary-foreground: '#06210f'
  dark-secondary: '#262626'
  dark-secondary-foreground: '#eeeeeb'
  dark-muted: '#222222'
  dark-muted-foreground: '#a2a29e'
  dark-accent: '#1f3328'
  dark-accent-foreground: '#cdeedc'
  dark-destructive: '#ff8a80'
  dark-destructive-foreground: '#2b0a07'
  dark-warning: '#f0b45a'
  dark-warning-foreground: '#2a1a00'
  dark-success: '#6fd08c'
  dark-success-foreground: '#07220f'
  dark-border: '#2d2d2d'
  dark-input: '#404040'
  dark-ring: '#7fd1a3'
  dark-chart-1: '#7fd1a3'
  dark-chart-2: '#f0b45a'
  dark-chart-3: '#6fd08c'
  dark-chart-4: '#ff8a80'
  dark-chart-5: '#a2a29e'
typography:
  body:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '15px'
    fontWeight: 400
    lineHeight: 1.4
  heading:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '16px'
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: 'ui-serif, Georgia, serif'
    fontSize: '26px'
    fontWeight: 600
    lineHeight: 1.2
  mono:
    fontFamily: 'ui-monospace, SFMono-Regular, monospace'
    fontSize: '12px'
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: '6px'
  md: '10px'
  lg: '16px'
spacing:
  control: '40px'
  row: '48px'
  gutter: '32px'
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

# Design System: Forest comfortable

## Overview

A roomier look for tools used a few times a day.
Controls are 40 px high, table rows 48 px, body text 15 px, with rounded corners.
One green accent marks where a person acts; amber, red and green appear only for warnings, errors and success.

## Colors

Neutral greys carry the layout; colour only means something.
Every colour has a dark twin named with a `dark-` prefix, and `pnpm design` turns both into the theme.

## Typography

System sans for body text and a serif title, system mono for ids and codes.

## Layout

A 208 px sidebar, a 32 px page gutter and roomy tables.

## Do's and Don'ts

- Do use theme tokens such as `bg-background` and `text-muted-foreground`.
- Don't write a hex colour or a Tailwind palette class such as `bg-blue-500`.

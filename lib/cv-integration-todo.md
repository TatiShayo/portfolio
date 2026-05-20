# Portfolio Upgrade Scripts

These scripts populate the content.ts file with CV data. Run in order.

## Step 1: Update content.ts

Add education data and missing experience entries:
- Add `education` array (JKUAT BIT, Cisco Networking, JKUAT Diploma, Upper Hill)
- Add warehouse assistant experience to experience[]
- Add `cvUrl` field to bio
- Update project links with real ones where possible

## Step 2: Update About.tsx
- Show education timeline
- Add CV download button with icon
- Show "Currently" status from CV data

## Step 3: Update globals.css
- Add glassmorphism utility classes
- Map Open Props tokens to Tailwind theme
- Add emerald gradient variants

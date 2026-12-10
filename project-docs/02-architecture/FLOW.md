# Flowcharts

## 1. Stage-gate flow
```mermaid
flowchart TD
  A[Agent reads STATUS.md] --> B{Earlier stages Completed,<br/>approved and evidence exists?}
  B -- No --> X[STOP and report to owner]
  B -- Yes --> C[Work on first non-Completed stage]
  C --> D[Meet Definition of Done]
  D --> E[Set Ready for review,<br/>add evidence, one commit]
  E --> F[STOP and wait]
  F --> G{Owner review}
  G -- Approved --> H[Owner sets Completed<br/>with name and date]
  G -- Changes needed --> C
  H --> I[Next stage]
  C -. bug from earlier stage .-> R[Set that stage Reopened,<br/>later stages Blocked]
```

## 2. Site map and navigation
```mermaid
flowchart LR
  Home[index.html] --- About[about.html]
  Home --- Menu[menu.html]
  Home --- Gallery[gallery.html]
  Home --- Contact[contact.html]
  Home -->|View Our Menu button| Menu
  Nav((Same nav + footer<br/>on every page)) -.-> Home
  Nav -.-> About
  Nav -.-> Menu
  Nav -.-> Gallery
  Nav -.-> Contact
```

## 3. Hamburger menu (script.js, feature 1)
```mermaid
flowchart TD
  L[Page loads] --> Q{Menu button exists?}
  Q -- No --> Z[Do nothing]
  Q -- Yes --> W[Listen for clicks]
  W --> T[Click button: toggle links,<br/>set aria-expanded]
  W --> K[Click a link or press Escape:<br/>close menu, aria-expanded false]
```

## 4. Contact form (script.js, feature 2)
```mermaid
flowchart TD
  L[Page loads] --> Q{Contact form exists?}
  Q -- No --> Z[Do nothing]
  Q -- Yes --> S[Wait for submit]
  S --> V{Browser validation passes?}
  V -- No --> M[Browser shows its own messages]
  V -- Yes --> P[preventDefault]
  P --> A[alert: Thank you! Your message has been sent.]
  A --> R[form.reset]
```
Note: nothing is sent or stored. This is a front-end demo.

## 5. Delivery path
```mermaid
flowchart LR
  Build[Agent builds locally] --> Commit[One commit per stage]
  Commit --> Push[Owner pushes to private GitHub repo]
  Push --> CF[Cloudflare preview URL]
  CF --> Check[Live check by owner]
  Check --> Blockers{Go-live blockers clear?}
  Blockers -- No --> Wait[Stay on preview URL]
  Blockers -- Yes --> Domain[Connect real domain]
  Domain --> Handover[Handover and client sign-off]
```

# Stage 17 — Android/browser back navigation

- Panel selections create history entries with panel IDs.
- Back/popstate restores the selected calculator, knowledge library, or teacher panel.
- Escape is a guarded fallback and only navigates when a panel state is present.
- The WebView/native back integration still requires device testing; this stage adds web-history behavior, not a claim of physical verification.

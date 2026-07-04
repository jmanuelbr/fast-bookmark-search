# Privacy Policy for Fast Bookmark Search

**Last Updated:** July 4, 2026

## Overview

Fast Bookmark Search is committed to protecting your privacy. This extension does not collect, transmit, or share any personal information.

## Data Collection

**We DO NOT collect any user data.**

The extension does not:
- Track your browsing activity
- Collect personal information
- Use analytics or tracking tools
- Send data to external servers
- Share information with third parties

## Data Storage (Local Only)

The extension stores data **locally on your device only**:

### 1. Bookmark Access
- The extension reads your Chrome bookmarks using the Bookmarks API
- This data is processed in your browser's memory for search functionality
- Bookmark data is NEVER transmitted or stored externally

### 2. Visit History (Optional)
- Stores your last 15 visited bookmarks locally on your device
- Used to provide quick access to recently used bookmarks
- Can be disabled in extension settings at any time
- Can be cleared with one click in settings
- Stored using Chrome's local storage (chrome.storage.local)
- Never leaves your device

### 3. User Settings
- Language preference (15 languages supported)
- History toggle (enabled/disabled)
- Theme preference (light/dark)
- Stored using Chrome's sync storage (chrome.storage.sync)
- Synchronized across your Chrome browsers if you're signed in to Chrome
- Never sent to our servers (we don't have any servers)

## Permissions Used

### bookmarks
- **Why:** To read and search your Chrome bookmarks
- **How:** Accesses bookmark tree to build a search index in memory
- **Data retention:** Processed in memory only, not stored permanently

### storage
- **Why:** To save your preferences and optional visit history
- **How:** Uses Chrome's built-in storage APIs (local and sync)
- **Data retention:** Stored on your device until you clear it or uninstall the extension

### tabs
- **Why:** To detect whether the bookmark you're opening is already open in another tab, so the extension can switch to that tab instead of opening a duplicate ("Switch to existing tab" feature)
- **How:** When you open a bookmark, the extension reads the URLs of your open tabs in memory and compares them to the bookmark's URL. It only matches URLs; it never records, stores, or transmits your tab information
- **Data retention:** Tab URLs are read on demand and used only for the moment of comparison — nothing is stored
- **Control:** This behavior can be disabled in extension settings ("Tabs" section)

## Third-Party Services

The extension uses ONE external service:
- **Google Favicon Service** (www.google.com/s2/favicons)
  - Used only to display website icons next to bookmarks
  - This is a standard Chrome feature
  - Only the domain name is sent to Google (no personal data)
  - Subject to [Google's Privacy Policy](https://policies.google.com/privacy)

## Data Security

- All data processing happens locally in your browser
- No data is transmitted to external servers
- No authentication or login required
- Open source code available for review on GitHub

## Your Rights

You have complete control:
- **Disable history tracking:** Toggle off in settings
- **Clear history:** One-click clear in settings
- **Delete all data:** Uninstall the extension
- **Review code:** Extension source code is available on GitHub

## Children's Privacy

This extension does not knowingly collect any information from users of any age. No data collection means no special provisions needed for children's privacy.

## Changes to This Policy

We will update this privacy policy if the extension's data handling practices change. Any updates will be:
- Posted here with a new "Last Updated" date
- Included in the extension's update notes
- Notified through the Chrome Web Store update process

## Compliance

This extension complies with:
- Chrome Web Store Developer Program Policies
- General Data Protection Regulation (GDPR)
- California Consumer Privacy Act (CCPA)
- Other applicable privacy laws

## Contact

For privacy questions or concerns:
- Open an issue on our GitHub repository
- Contact through the Chrome Web Store support section

## Open Source

The complete source code is available for review and auditing:
- License: MIT
- All code is included in the extension package
- No hidden functionality or obfuscated code

---

**Summary:** This extension is privacy-first. We don't collect your data because we don't want or need it. Everything stays on your device.


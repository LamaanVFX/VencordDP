# Phoenix plugin compatibility

- MutualGroupDMs: implemented local-cache lookup and a native message context menu action through Sunbird's desktop addProfileTab adapter. No HTTP transport or token access. Mock tested; live Discord test pending. Uses cached channels, which may be incomplete. The action displays a native page and copies channel links rather than navigating. Not full Vencord parity.
- SilentTyping: existing native Sunbird plugin.
- HorizontalServerList and ServerColumns: native layout port not implemented. Neither CSS selectors nor a toolbar shortcut can replace GPUI's existing rail.
- Full Vencord API / Electron plugin compatibility: not implemented.

Install the individual JavaScript plugin in the existing Sunbird runtime. No need to replace the loader or install the native baseline artifact. For Mutual Groups, right-click a message from the user and select Mutual Groups. Requires the gateway permission for read-only local cache access.

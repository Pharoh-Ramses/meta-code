<img src="./apps/mobile/assets/meta-code.png" width="80" alt="" />

# Meta Code

Meta Code is an experimental coding workspace for Meta Quest 3. It is an **unofficial fork** of [T3 Code](https://github.com/pingdotgg/t3code), independent of T3 Tools, Inc. and Meta Platforms, Inc. Neither company endorses or maintains it.

[Build, sideload, and test on Quest 3](./docs/quest-poc.md)

Your computer runs the T3 Code server and coding agents. The headset runs the React Native client. Pair it with your computer to open a thread, send a prompt, and review changes over the existing authenticated WebSocket connection.

The proof of concept separates three experiments.

- **Panel** tests a real session in one Android window.
- **Windows** adds two React Native companion windows in Horizon Home.
- **Immersive** puts the client in a Meta Spatial SDK activity with passthrough and full VR.

Headset verification is pending. The server, desktop, and web sources remain upstream code. This fork targets the mobile client only.

## License

The source is [MIT licensed](./LICENSE). Thanks to T3 Tools and the [T3 Code contributors](https://github.com/pingdotgg/t3code/graphs/contributors) for the original client and server. Upstream [trademarks and branding](./TRADEMARK.md) and the Meta SDKs have their own terms.

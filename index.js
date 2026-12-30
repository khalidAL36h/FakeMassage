export default class FakeMessage {
    constructor() {
        this.name = "FakeMessage";
        this.version = "1.0.4";
    }

    onLoad() {
        console.log("[FakeMessage] loaded");
    }

    onUnload() {}
}

/**
 * @name FakeMessage
 * @author HeRo - Ninja
 * @version 1.0.1
 * @description Fake message text in reply bar
 */

const { patcher, storage } = require("@vendetta");
const { findByProps } = require("@vendetta/metro");
const { React } = require("@vendetta/metro/common");
const { showInputAlert } = require("@vendetta/ui/alerts");

const fakeStore = storage.useProxy({ edits: {} }, { edits: {} });

function promptFake(message) {
    showInputAlert({
        title: "Fake Message",
        placeholder: "اكتب النص المزيف...",
        initialValue: fakeStore.edits[message.id] || "",
        confirmText: "تعديل",
        cancelText: "إلغاء",
        onConfirm: (text) => {
            if (!text || !text.trim()) delete fakeStore.edits[message.id];
            else fakeStore.edits[message.id] = text.trim();
        }
    });
}

module.exports = {
    onLoad() {
        this.patchReplyBar();
        this.patchMessageContent();
    },
    onUnload() {
        patcher.unpatchAll("FakeMessage");
    },

    patchReplyBar() {
        const ReplyMod = findByProps("ChannelReply") || findByProps("ReplyBar");
        if (!ReplyMod) return;
        const targetFn = ReplyMod.ChannelReply ? "ChannelReply" : "ReplyBar";

        patcher.after("FakeMessage", ReplyMod, targetFn, ([props], res) => {
            const replyMsg = props?.reply?.message;
            if (!replyMsg || !res?.props) return;

            const { Pressable, Text } = findByProps("Pressable", "Text") || {};
            if (!Pressable || !Text) return;

            const btn = React.createElement(Pressable, {
                key: "fake-msg-btn",
                onPress: () => promptFake(replyMsg),
                style: {
                    marginLeft: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 6,
                    backgroundColor: "#3b3d44",
                },
            }, React.createElement(Text, {
                style: { color: "#fff", fontSize: 13, fontWeight: "600" }
            }, "Fake Message"));

            const children = [].concat(res.props.children || []);
            res.props.children = [...children, btn];
        });
    },

    patchMessageContent() {
        const mod = findByProps("MessageContent");
        const MessageContent = mod?.default || mod;
        if (!MessageContent) return;

        patcher.after("FakeMessage", MessageContent, "type", ([props], res) => {
            const msg = props?.message;
            if (!msg) return;

            const fake = fakeStore.edits[msg.id];
            if (!fake) return;

            const replaceText = (node) => {
                if (!node || typeof node !== "object") return;
                if (Array.isArray(node)) return node.forEach(replaceText);
                if (node.props && typeof node.props.children === "string") {
                    node.props.children = fake;
                }
                if (node.props?.children) replaceText(node.props.children);
            };
            replaceText(res);
        });
    }
};

import { patcher, storage } from "@vendetta";
import { findByProps } from "@vendetta/metro";
import { React } from "@vendetta/metro/common";
import { showInputAlert } from "@vendetta/ui/alerts";

const fakeStore = storage.useProxy({ edits: {} }, { edits: {} });

export default {
    onLoad() {
        const ReplyMod = findByProps("ChannelReply") || findByProps("ReplyBar");
        const targetFn = ReplyMod?.ChannelReply ? "ChannelReply" : "ReplyBar";
        if (ReplyMod && targetFn) {
            patcher.after("FakeMessage", ReplyMod, targetFn, ([props], res) => {
                const replyMsg = props?.reply?.message;
                if (!replyMsg || !res?.props) return;
                const { Pressable, Text } = findByProps("Pressable", "Text") || {};
                if (!Pressable || !Text) return;
                const btn = React.createElement(Pressable, {
                    key: "fake-btn",
                    onPress: () => showInputAlert({
                        title: "Fake Message",
                        placeholder: "اكتب النص المزيف...",
                        onConfirm: (text) => {
                            if (!text?.trim()) delete fakeStore.edits[replyMsg.id];
                            else fakeStore.edits[replyMsg.id] = text.trim();
                        }
                    }),
                    style: { marginLeft: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: "#3b3d44" }
                }, React.createElement(Text, { style: { color: "#fff" } }, "Fake"));
                res.props.children = [...[].concat(res.props.children || []), btn];
            });
        }

        const mod = findByProps("MessageContent");
        const MessageContent = mod?.default || mod;
        if (MessageContent) {
            patcher.after("FakeMessage", MessageContent, "type", ([props], res) => {
                const msg = props?.message;
                const fake = msg && fakeStore.edits[msg.id];
                if (!fake) return;
                const walk = (n) => {
                    if (!n || typeof n !== "object") return;
                    if (Array.isArray(n)) return n.forEach(walk);
                    if (typeof n.props?.children === "string") n.props.children = fake;
                    else if (n.props?.children) walk(n.props.children);
                };
                walk(res);
            });
        }
    },
    onUnload() {
        patcher.unpatchAll("FakeMessage");
    }
};

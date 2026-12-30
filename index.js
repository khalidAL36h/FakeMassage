const patcher = globalThis.vendetta?.patcher || globalThis.Distra?.patcher;
const findByProps = globalThis.vendetta?.metro?.findByProps || globalThis.Distra?.metro?.findByProps;
const React = globalThis.vendetta?.metro?.common?.React || globalThis.Distra?.metro?.common?.React;

export default {
    onLoad() {
        if (!patcher || !findByProps || !React) {
            console.log("[FakeMessage] missing globals", { patcher: !!patcher, findByProps: !!findByProps, React: !!React });
            return;
        }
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
                    onPress: () => console.log("[FakeMessage] pressed"),
                    style: { marginLeft: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: "#3b3d44" }
                }, React.createElement(Text, { style: { color: "#fff" } }, "Fake"));
                res.props.children = [...[].concat(res.props.children || []), btn];
            });
        }
    },
    onUnload() {
        patcher?.unpatchAll("FakeMessage");
    }
};

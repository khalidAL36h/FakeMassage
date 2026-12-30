const { patcher } = globalThis.vendetta || {};
const { findByProps } = globalThis.vendetta?.metro || {};
const React = globalThis.vendetta?.metro?.common?.React;

export default {
    onLoad() {
        console.log("FakeMessage loaded - available:", !!patcher, !!findByProps, !!React);
    },
    onUnload() {}
};

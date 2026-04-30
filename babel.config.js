module.exports = {
  presets: [
    "@babel/preset-env",
    {
      /**
       * 根据目标浏览器做语法转换
       */
      targets: {
        chrome: "80",
        edge: "80",
        firefox: "78",
        safari: "13",
      },

      /**
       * 按需引入 polyfill
       * 需要安装 core-js  [pnpm add core-js -D]
       */
      useBuiltIns: "usage",
      corejs: 3,
    },
  ],
};

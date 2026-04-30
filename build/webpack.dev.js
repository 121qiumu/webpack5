const { merge } = require("webpack-merge");
const baseConfig = require("./webpack.base");

module.exports = merge(baseConfig, {
  /**
   * development 模式
   * 特点：构建快、代码不压缩、方便调试
   */
  mode: "development",
  devtool: "eval-cheap-module-source-map",

  module: {
    rules: [
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.less$/,
        use: ["style-loader", "css-loader", "less-loader"],
      },
    ],
  },

  devServer: {
    host: "0.0.0.0",
    port: 1213,
    open: false,
    compress: true,
    hot: true,
    /**
     * Vue Router history 模式必须配置
     * 否则刷新 未配置的route 会 404
     *
     * 原理：
     * 访问任意前端路由时，都返回 index.html
     * 再交给 Vue Router 接管
     */
    historyApiFallback: true,
    proxy: {
      "/api": {
        target: "http://test-example.com",
        changeOrigin: true,
        pathRewrite: {
          "^/api": "",
        },
      },
    },
    client: {
      overlay: {
        errors: true,
        warings: false,
      },
    },
  },
});

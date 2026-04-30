const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebapckPlugin = require("copy-webpack-plugin");
const { VueLoaderPlugin } = require("vue-loader");

module.exports = {
  entry: {
    app: path.resolve(__dirname, "../src/main.js"),
  },

  output: {
    path: path.resolve(__dirname, "/dist"),
    filename: "js/[name].js",
    /**
     * 异步 chunk 文件名
     * 路由懒加载 import() 生成的文件会使用这个规则
     */
    chunkFileName: "js/[name].js",
    clean: true,
  },

  resolve: {
    extensions: ["js", "vue"],
    alias: {
      "@": path.resolve("../src"),
    },
  },

  module: {
    rules: [
      {
        test: /\.vue$/,
        use: "vue-loader",
      },
      {
        test: /\.js$/,
        /**
         * 只处理 src 下的业务代码
         * 不处理 node_modules，避免构建变慢
         */
        includes: path.resolve("../src"),
        use: {
          loader: "babel-loader",
          options: {
            /**
             * 开启 babel 缓存
             * 第二次构建会更快
             */
            cacheDirectory: true,
            /**
             * 不生成压缩缓存文件
             * 通常开发环境更快一点
             */
            cacheComPression: false,
          },
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg|webp)$/i,
        /**
         * asset 会自动判断：
         * 小于 maxSize => 转 base64
         * 大于 maxSize => 输出独立文件
         */
        type: "asset",
        parser: {
          dataUrlCondition: {
            /**
             * 小于 8KB 的图片转 base64
             * 好处：减少 HTTP 请求
             * 注意：不要设置太大，否则 JS 体积会变大
             */
            maxSize: 8 * 1024,
          },
        },
        generate: {
          filename: "img/[name].[hash:8][ext]",
        },
      },
      {
        test: /\.(woff2?|eot|ttf|otf)$/i,
        // asset/resource 表示始终输出独立文件
        type: "asset/resource",
        generate: {
          filename: "fonts/[name].[hash:8][ext]",
        },
      },
    ],
  },

  plugins: [
    new VueLoaderPlugin(),
    /**
     * HtmlWebpackPlugin
     * 根据 public/index.html 生成 dist/index.html
     * 并自动注入 JS/CSS 资源
     */
    new HtmlWebpackPlugin({
      template: path.resolve("../public/index.html"),
      filename: "index.html",
      title: "搜也后台管理系统",
      scriptLoading: "defer",
    }),
    /**
     * CopyWebpackPlugin
     * 用于复制 public 下不需要 webpack 处理的静态资源
     * 例如 favicon.ico、静态配置文件等
     */
    new CopyWebapckPlugin({
      patterns: [
        {
          from: path.resolve("../public"),
          to: path.resolve("../dist"),
          globOptions: {
            /**
             * index.html 已经由 HtmlWebpackPlugin 处理
             * 所以这里不再复制
             */
            ignore: ["**/index.html"],
          },
          noErrorOnMissing: true,
        },
      ],
    }),
  ],
  /**
   * 构建缓存
   * webpack5 的 filesystem cache 会把缓存写入磁盘
   * 二次构建更快
   */
  cache: {
    type: "filesystem",
    // 当 webpack 配置变化时，缓存自动失效
    buildDependencies: {
      config: [__filename],
    },
  },
  // 性能提示
  performance: {
    hints: false,
  },
};

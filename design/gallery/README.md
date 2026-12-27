# 科普画廊 · A 星盘

已选定 A 为主稿。页头从 Hexo 生成的 `public/index.html` 和主站样式中提取，需要先有本地站点构建结果。从仓库根目录执行 `node design/gallery/preview.cjs`，打开 [星盘交互稿](http://localhost:4000/gallery-preview/) 即可体验地理和化学两个展区。如端口已占用，可在 PowerShell 用 `$env:PORT = 4010` 指定空闲端口再启动。

也可以从[本地首页](http://localhost:4000/)的「科普画廊」菜单进入。此预览服务只将地理和化学临时重定向到星盘。[植物卡片](http://localhost:4000/gallery/PlantCard/)和[三行情书](http://localhost:4000/gallery/ScienceLetter/)沿用原页面，旧预览链接也会转到原页面。主站源码、生成文件和构建配置均未修改。

## 备选方案

在[四案对比](http://localhost:4000/gallery-preview/compare.html)中按 1 至 4 切换。四案使用同一个「潮汐」词条和钱塘江口案例。B、C、D 用来比较地理首屏，其他展区通过链接进入 A。

- [A 星盘](http://localhost:4000/gallery-preview/#geography) 把可操作的展品放在中心，左侧为词名，右侧为导读。底部刻度对应展品。
- [B 地平线](http://localhost:4000/gallery-preview/orbital/) 以月球、钱塘江口和地球弧面构成场景。城市灯光由程序模拟。
- [C 潮场](http://localhost:4000/gallery-preview/wave/) 用粒子和曲线表现涌潮。右下角可暂停，右上角可回到地球。这是视觉示意。
- [D 等高线](http://localhost:4000/gallery-preview/contour/) 以纸张色和靛蓝呈现地图版画。海洋线条根据到海岸的距离绘制，只作装饰，不代表水深。

## A 星盘的展区

| 展区 | 首屏和操作 | 阅读范围 |
| --- | --- | --- |
| [地理名词卡片](http://localhost:4000/gallery-preview/#geography) | 拖动地球，点击任意标注放大并查看原理示意，侧栏内显示关系网、原卡和正文 | 7 个三维模型和 18 幅二维原理图，可直接打开[地幔热柱](http://localhost:4000/gallery-preview/#geography/mantle-plume) |
| [化学名词卡片](http://localhost:4000/gallery-preview/#chemistry) | 首屏为周期表，金色格有关联文章。小屏可放大并横向滑动 | 118 个元素，10 个元素关联原有 8 篇文章。氢关联 3 篇，碱金属各关联 2 篇，氮、氧、氟关联氢键 |

## 设计取舍

- 沿用主站首页的导航和科普画廊下拉菜单。桌面把作品和导读并排，手机把作品置于导读上方。地理和化学之间切换时保留选中的展品。
- 地球会沿松手时的方向逐渐减速。按住停一下再松手可精确定位，滑行中再按一下即可停住。远近两层圆点星光随旋转产生视差，打开系统的「减少动态效果」后，星光保持静止，松手时地球立即停止。
- 左右方向键在展厅切换展品，在阅读页按完整目录顺序翻篇，在原作预览中切换图片。`/` 搜索四区目录和主站文章，`Esc` 逐层退出。进入地理详情后可点关系网中的词名切换，点击球外空白或「返回地球」回到全景。
- 地球的点位用来举例，坐标为近似值，不表示现象的唯一发生地。关系网一次展示一层，连线是编辑拟定的阅读线索。图例用于解释现象，模型坐标、地形高差、时间和颜色均为示意，不能用于读出实际地形或过程速率。
- 原文和原作来自 `source/gallery`。预览服务从原页面提取名录，前端直接加载两份词条数据。返回主站和画廊首页使用仓库已有的 `public` 目录。未发布设计稿。

## 素材与数据

- 星盘使用 WebGL 正交投影，另有 Canvas 降级绘制。从 [world-atlas 2.0.2](https://github.com/topojson/world-atlas) 的 [Natural Earth 陆地轮廓](https://www.naturalearthdata.com/) 计算点阵。原始数据在 `assets/land-50m.json`，授权见 `assets/LICENSE.txt`。
- 周期表由 `elements.js` 和 CSS 排布。新增词卡后，可在 `elements.js` 的 `themes` 中用文章 ID 关联一个或多个元素符号，元素专篇始终排在相关专题前。未使用 AI 生成图片。元素中文名可参阅[全国科学技术名词审定委员会的命名材料](https://www.unicode.org/L2/L2017/17156-irgn2198-chem-term.pdf)。

## 地理模型与原理图

- `geology.js` 定义高度场、地层、材质和模型说明。地幔热柱、洋中脊、大陆架、潟湖、阶步、溯源侵蚀、基准面使用三维地形。当前场景为概念剖面，选点为实例，地貌并非当地实测复原。
- `relief.js` 用同一高度场生成顶面和切面，WebGL 和 Canvas 深度缓冲使用同一套三角网格。`model-view.js` 把标注和流向投影到模型坐标。拖动旋转或选择立体、剖面、俯视。旋转范围以保持正面剖切可见为限。动态模型能单独暂停，系统“减少动态效果”开启时默认暂停。
- 地幔热柱图中，橙红色表示相对较热的地幔，亮点表示局部熔体，细线表示向浅部迁移的路径。依据 [USGS 夏威夷火山的演化](https://www.usgs.gov/observatories/hvo/evolution-hawaiian-volcanoes) 和 [USGS 热点模型](https://pubs.usgs.gov/gip/dynamic/hotspots.html)。洋中脊模型移去海水，展示不同于板内热点的发散边界，参考 [WHOI 洋中脊](https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/seafloor-below/mid-ocean-ridges/)。
- `phenomena.js` 用 SVG 表达时间曲线、剖面和俯视关系。潮位图为理想化曲线。艾克曼螺旋按稳态、深水和常涡黏系数假设绘制，参考 [NOAA 术语表](https://tidesandcurrents.noaa.gov/glossary)。灯柱用等高光源和观察者展示镜面反射。这些假设只用于原理图，原始词卡保留在侧栏。

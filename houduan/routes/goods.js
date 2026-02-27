const express = require("express");
const router = express.Router();
const fs = require("fs");
const multer = require("multer");
const { query } = require('./db/conn');

const {IP, PORT, EXTERNAL_IP} = require('../utils/common')

/* 设置CROS 解决跨域 */
router.all("*", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization");
  next();
});

/* 上传图片 */
const storage = multer.diskStorage({
  destination: "public/upload/imgs/goods_img",
  filename: function (req, file, cb) {
    const fileFormat = file.originalname.split(".");
    const filename = new Date().getTime();
    cb(null, filename + "." + fileFormat[fileFormat.length - 1]);
  },
});
const upload = multer({
  storage,
});

router.post("/goods_img_upload", upload.single("file"), (req, res) => {
  let { filename } = req.file;
  res.send({ code: 0, msg: "上传成功!", imgUrl: filename });
});

/**
 * token鉴权
 */
const jwt = require("jsonwebtoken");
const expressJwt = require("express-jwt");
const secretKey = "houpu";

router.use(
  expressJwt({
    secret: secretKey,
  }).unless({
    path: ["/goods/goods_img_upload", "/goods/goods_list"], // 不需要验证token的地址
  })
);

// 拦截器
router.use(function (err, req, res, next) {
  if (err.name === "UnauthorizedError") {
    res.status(401).send({ code: 401, msg: "无效的token" });
  }
});

/* 添加商品 */
router.post("/add", (req, res) => {
  let { name, category, price, imgUrl, goodsDesc } = req.body;

  if (!name || !category || !price || !imgUrl || !goodsDesc) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  let ratings = [
    {
      username: "3******c",
      rateTime: 1469281964000,
      rateType: 0,
      text: "很喜欢的粥",
      avatar:
        "http://static.galileo.xiaojukeji.com/static/tms/default_header.png",
    },
    {
      username: "2******3",
      rateTime: 1469271264000,
      rateType: 1,
      text: "味道一般",
      avatar:
        "http://static.galileo.xiaojukeji.com/static/tms/default_header.png",
    },
    {
      username: "3******b",
      rateTime: 1469261964000,
      rateType: 0,
      text: "不错，很好吃，我经常吃这一家，非常赞，以后也会常来吃，强烈推荐",
      avatar:
        "http://static.galileo.xiaojukeji.com/static/tms/default_header.png",
    },
  ];
  ratings = JSON.stringify(ratings);
  let sellCount = Math.random() * 300;

  const sql = `insert into goods(name, category, price, imgUrl, goodsDesc, rating, ratings, sellCount) values("${name}", "${category}", ${price}, "${imgUrl}", "${goodsDesc}", 100, '${ratings}', ${sellCount})`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "添加商品成功" });
    } else {
      res.send({ code: 1, msg: "添加商品失败" });
    }
  });
});

/* 获取商品列表 */
router.get("/list", (req, res) => {
  let { currentPage, pageSize, name, category } = req.query;

  if (!currentPage || !pageSize) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  let sql = `select * from goods where 1 = 1`;
  let total;

  if (name) {
    sql += ` and name like "%${name}%"`;
  }

  if (category) {
    sql += ` and category like "%${category}%"`
  }

  sql += ` order by ctime desc`;

  console.log(sql)

  query(sql, (err, data) => {
    if (err) throw err;
    total = data.length;
  });

  let n = (currentPage - 1) * pageSize;
  sql += ` limit ${n}, ${pageSize}`;

  query(sql, (err, data) => {
    if (err) throw err;
    res.send({ code: 0, total, data });
  });
});

/* 删除商品 */
router.get("/del", (req, res) => {
  let { id } = req.query;
  if (!id) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `delete from goods where id = ${id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "删除成功!" });
    } else {
      res.send({ code: 1, msg: "删除失败！" });
    }
  });
});

// 修改商品
router.post("/edit", (req, res) => {
  let { id, name, category, price, imgUrl, goodsDesc } = req.body;

  if (!(id && name && category && price && imgUrl && goodsDesc)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  const sql = `update goods set name="${name}", category="${category}", price='${price}',
	 imgUrl="${imgUrl}", goodsDesc="${goodsDesc}" where id=${id}`;

  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "修改商品成功!" });
    } else {
      res.send({ code: 1, msg: "修改商品失败!" });
    }
  });
});

/* 添加商品分类 */
router.post("/addcate", (req, res) => {
  let { cateName, state } = req.body;
  if (!cateName || !state) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  state = JSON.parse(state);
  state = state === true ? 1 : 0;

  const sql = `insert into goods_cate(cateName, state) values("${cateName}", ${state})`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "添加商品分类成功" });
    } else {
      res.send({ code: 1, msg: "添加商品分类失败" });
    }
  });
});

/* 查询所有商品分类 */
router.get("/catelist", (req, res) => {
  let { currentPage, pageSize } = req.query;

  if (!currentPage || !pageSize) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  let sql = `select * from goods_cate`;
  let total;

  query(sql, (err, data) => {
    if (err) throw err;
    total = data.length;
  });
  let n = (currentPage - 1) * pageSize;
  sql += ' order by id desc';
  sql += ` limit ${n}, ${pageSize}`;

  query(sql, (err, data) => {
    if (err) throw err;
    res.send({ total, data });
  });
});

/* 删除商品分类 */
router.get("/delcate", (req, res) => {
  const { id } = req.query;

  if (!id) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  const sql = `delete from goods_cate where id=${id}`;

  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "删除商品分类成功" });
    } else {
      res.send({ code: 1, msg: "删除商品分类失败" });
    }
  });
});

/* 修改商品分类 */
router.post("/editcate", (req, res) => {
  let { id, cateName, state } = req.body;

  if (!id || !cateName || !state) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  state = JSON.parse(state);
  state = state === true ? 1 : 0;

  const sql = `update goods_cate set cateName="${cateName}", state=${state} where id=${id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "修改商品分类成功" });
    } else {
      res.send({ code: 1, msg: "修改商品分类失败" });
    }
  });
});

/* 查询所有商品分类的名称 */
router.get("/categories", (req, res) => {
  let sql = `select cateName from goods_cate where state = 1`;
  query(sql, (err, data) => {
    if (err) throw err;
    res.send({ categories: data });
  });
});

/* App端商品数据*/
router.get("/goods_list", (req, res) => {
  const sql = `select * from goods order by ctime desc`;
  query(sql, (err, data) => {
    if (err) throw err;
    console.log(data)
    const categoryName = [...new Set(data.map((v) => v.category))].reverse();

    const arr = [];
    categoryName.forEach((cate) => {
      const obj = {
        name: "",
        foods: [],
      };
      data.forEach((v) => {
        if (v.category === cate) {
          obj.name = v.category;
          obj.foods.push(v);
        }
      });
      arr.push(obj);
    });
    // console.log(arr[0].foods[0])

    for (let v of arr) {
      for (let food of v.foods) {
        food.imgUrl =
          `http://${EXTERNAL_IP}:${PORT}/upload/imgs/goods_img/${food.imgUrl}`;
        food.ratings = JSON.parse(food.ratings);
      }
    }
    // console.log(arr[0].foods[0].ratings[1])
    res.send({ goodsList: arr.reverse() });
  });
});

/* 商品统计 */
router.get('/goodstotal', (req, res) => {
	let { date } = req.query;
	date = JSON.parse(date);
	let sql = `select category, sum(sellCount) as totalSell from goods`;

	if (date && date.length) {
		sql += ` where ctime between "${date[0]}" and "${date[1]}" group by category`;
	}
	query(sql, (err, data) => {
		if (err) throw err;
		res.send({ data });
	})
})

module.exports = router;

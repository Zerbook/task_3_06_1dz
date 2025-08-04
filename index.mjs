import express from "express";
import path from "path";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import { Request } from "./models/Request.js"; // Модель заявки
import { fileURLToPath } from "url";
import { loginUser } from "./users.controller.mjs";
import { auth } from "./middlewares/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = 3000;
const app = express();

app.set("view engine", "ejs");
app.set("views", "pages");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.render("form", { success: false });
});

// app.get("/form", (req, res) => {
//   res.render("form", { success: false });
// });

app.post("/", async (req, res) => {
  const { fullName, phone, problem } = req.body;

  try {
    await Request.create({ fullName, phone, problem });
    res.render("form", { success: true });
  } catch (e) {
    console.error("Ошибка при сохранении заявки:", e);
    res.render("form", { success: false });
  }
});

app.get("/login", async (req, res) => {
  res.render("login", {
    title: "Clinic App",
    error: false,
  });
});

app.post("/login", async (req, res) => {
  try {
    const token = await loginUser(req.body.email, req.body.password);

    res.cookie("token", token, { httpOnly: true });

    res.redirect("/admin/requests");
  } catch (e) {
    res.render("login", {
      title: "Clinic App",
      error: e.message,
    });
  }
});

// app.get("/register", async (req, res) => {
//   res.render("register", {
//     title: "Clinic App",
//     error: undefined,
//   });
// });

// app.post("/register", async (req, res) => {
//   try {
//     await addUser(req.body.email, req.body.password);

//     res.redirect("/login");
//   } catch (e) {
//     if (e.code === 11000) {
//       res.render("register", {
//         title: "Clinic App",
//         error: "Email is already registered",
//       });

//       return;
//     }
//     res.render("register", {
//       title: "Clinic App",
//       error: e.message,
//     });
//   }
// });

app.get("/logout", (req, res) => {
  res.cookie("token", "", { httpOnly: true });

  res.redirect("/");
});

app.use(auth);

app.get("/admin/requests", async (req, res) => {
  const search = req.query.search || "";
  const page = Number(req.query.page || 1);
  const limit = 10;

  const query = {
    $or: [
      { fullName: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
      { problem: { $regex: search, $options: "i" } },
    ],
  };

  const total = await Request.countDocuments(query);
  const requests = await Request.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.render("requests", {
    requests,
    page,
    totalPages: Math.ceil(total / limit),
    search,
  });
});

mongoose
  .connect(
    "mongodb+srv://volk3332:qv6hhFvvmRRUVx4v@cluster0.o7qnbzo.mongodb.net/clinic-app?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => {
    app.listen(port, () => {
      console.log(`Сервер запущен на http://localhost:${port}`);
    });
  });

//jshint esversion:6
const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const _ = require("lodash");
const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI);

const app = express();
app.set('view engine', 'ejs');
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
        required: true,
    },
    post: {
        type: String,
        trim: true,
        required: true,
    }
});
const Blog = mongoose.model("Blog", blogSchema);

app.get('/', async function (req, res) {
    try {
        const blogs = await Blog.find({});
        res.render("home", { blogs: blogs });
    } catch (err) {
        console.error(err);
        res.render("home", { blogs: [] });
    }
});


app.get('/about', function (req, res) {
    res.render("about");
});

app.get('/contact', function (req, res) {
    console.log("opened contact")
    res.render("contact");
});

app.get('/compose', function (req, res) {
    res.render("compose");
});

app.post('/compose', async function (req, res) {
    try {
        const blog = new Blog({
            title: req.body.blogTitle,
            post: req.body.blogPost
        })
        await Blog.insertOne(blog);
        return res.redirect('/');
    }
    catch (err) {
        console.error(err);
        res.redirect('/');
    }
});

app.get('/post/:postName', async function (req, res) {
    try {
        const blogs = await Blog.find({});
        let matched = false;

        for (let i = 0; i < blogs.length; i++) {
            if (_.lowerCase(req.params.postName) === _.lowerCase(blogs[i].title)) {
                matched = true;
                return res.render("post", { title: blogs[i].title, content: blogs[i].post });
            }
        }

        if (!matched) {
            console.log("No post with this title exists");
            res.redirect('/');
        }
    }
    catch (err) {
        console.error(err);
        res.redirect('/');
    }
});


app.listen(process.env.PORT || 3000, function () {
    console.log("server is running at port 3000");
});
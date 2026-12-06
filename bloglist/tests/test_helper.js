const Blog = require('../models/blog')
const User = require('../models/user')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')

const blogsInDb = async () => {
    const blogs = await Blog.find({})
    return blogs.map(blog => blog.toJSON())
}

const usersInDb = async () => {
    const users = await User.find({})
    return users.map(user => user.toJSON())
}

const tokenGenerate = async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('secret', 10)
    const user = await new User({ username: 'testuser', name: 'Test', passwordHash }).save()

    const token = jwt.sign({ username: user.username, id: user._id }, process.env.SECRET)

    return { user, token }
}


module.exports = {
    blogsInDb, usersInDb, tokenGenerate
}
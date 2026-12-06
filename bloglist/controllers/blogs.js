const bloglistRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const jwt = require('jsonwebtoken')
const userExtractor = require('../utils/middleware').userExtractor

const getTokenFrom = request => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith("Bearer ")) {
    return authorization.replace('Bearer ', '')
  }
  return null
}

bloglistRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })

  response.json(blogs)
})

bloglistRouter.get('/:id', async (request, response, next) => {
  const blog = await Blog.findById(request.params.id)
  if (blog) {
    response.json(blog)
  } else {
    response.status(404).end()
  }
})

bloglistRouter.post('/', userExtractor, async (request, response, next) => {
  const body = request.body
  const user = request.user

  if(!user) {
    return response.status(400).json({ error: 'userId missing or not valid' })
  }

  const blog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes,
    user: user._id
})

  const savedBlog = await blog.save()
  user.blogs = user.blogs.concat(savedBlog)
  await user.save()

  response.status(201).json(savedBlog)
})

bloglistRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const user = request.user
  
  const blog = await Blog.findById(request.params.id)

  if(!(blog.user.toString() === user.id.toString())) {
      return response.status(400).json({ error: 'blog does not belong to logged in user' })
  }
  
  await Blog.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

bloglistRouter.put('/:id', async (request, response, next) => {
  const body =  request.body
  const blog = await Blog.findById(request.params.id)
  
  if (!blog) {
    response.status(404).end()
  }

  blog.title = body.title
  blog.author = body.author
  blog.likes = body.likes
  blog.url = body.url

  await blog.save()
  response.json(blog)
})

module.exports = bloglistRouter
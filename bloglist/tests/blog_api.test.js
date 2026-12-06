const bcrypt = require('bcrypt')
const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const supertest = require('supertest')
const app = require('../app')
const mongoose = require('mongoose')
const initialBlogs = require('./data').bigBloglist
const initialBlogOne = require('./data').oneBloglist
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')


const api = supertest(app)

describe('when there is initially one user in db', () => {
    beforeEach(async () => {
        await User.deleteMany({})

        const passwordHash = await bcrypt.hash('secret', 10)
        const user = new User({ username: "root", passwordHash })
            
        await user.save()
    })

    test('creation succeeds with a fresh username', async () => {
        const usersAtStart = await helper.usersInDb()

        const newUser = {
            username: 'mluukkai',
            name: 'Matti Luukkainen',
            password: 'salainen',
        }

        await api
            .post('/api/users')
            .send(newUser)
            .expect(201)
            .expect('Content-Type', /application\/json/)

        const usersAtEnd = await helper.usersInDb()
        assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

        const usernames = usersAtEnd.map(u => u.username)
        assert(usernames.includes(newUser.username))
    })

    test('creation fails with proper statuscode and message if username already taken', async () => {
        const usersAtStart = await helper.usersInDb()

        const newUser = {
            username: 'root',
            name: 'Superuser',
            password: 'salainen',
        }

        const result = await api
            .post('/api/users')
            .send(newUser)
            .expect(400)
            .expect('Content-Type', /application\/json/)

        const usersAtEnd = await helper.usersInDb()
        assert(result.body.error.includes('expected `username` to be unique'))

        assert.strictEqual(usersAtEnd.length, usersAtStart.length)
    })


    describe('user creation validity', () => {
        test('user creation fails if username is invalid', async () => {
            const usersAtStart = await helper.usersInDb()

            const newUser = {
                username: 'ab',
                name: 'Superuser',
                password: 'salainen',
            }

            const result = await api
                .post('/api/users')
                .send(newUser)
                .expect(401)
                .expect('Content-Type', /application\/json/)

            const usersAtEnd = await helper.usersInDb()
            assert(result.body.error.includes('username must be supplied and must be 3 or more characters long'))

            assert.strictEqual(usersAtEnd.length, usersAtStart.length)
        })

        test('user creation fails if username is not supplied', async () => {
            const usersAtStart = await helper.usersInDb()

            const newUser = {
                username: '',
                name: 'Superuser',
                password: 'salainen',
            }

            const result = await api
                .post('/api/users')
                .send(newUser)
                .expect(401)
                .expect('Content-Type', /application\/json/)

            const usersAtEnd = await helper.usersInDb()
            assert(result.body.error.includes('username must be supplied and must be 3 or more characters long'))

            assert.strictEqual(usersAtEnd.length, usersAtStart.length)
        })

        test('user creation fails if password is invalid', async () => {
            const usersAtStart = await helper.usersInDb()

            const newUser = {
                username: 'root123',
                name: 'Superuser',
                password: 'sa',
            }

            const result = await api
                .post('/api/users')
                .send(newUser)
                .expect(401)
                .expect('Content-Type', /application\/json/)

            const usersAtEnd = await helper.usersInDb()
            assert(result.body.error.includes('password must be supplied and must be 3 or more characters long'))

            assert.strictEqual(usersAtEnd.length, usersAtStart.length)
        })

        test('user creation fails if password is not supplied', async () => {
            const usersAtStart = await helper.usersInDb()

            const newUser = {
                username: 'root123',
                name: 'Superuser',
                password: '',
            }

            const result = await api
                .post('/api/users')
                .send(newUser)
                .expect(401)
                .expect('Content-Type', /application\/json/)

            const usersAtEnd = await helper.usersInDb()
            assert(result.body.error.includes('password must be supplied and must be 3 or more characters long'))

            assert.strictEqual(usersAtEnd.length, usersAtStart.length)
        })
    })
 
})

describe('when there is initally some blogs saved', () => {
    beforeEach(async () => {
        await Blog.deleteMany({})
        await Blog.insertMany(initialBlogs)
    })

    test('blogs are returned as json', async () => {
        await api
            .get('/api/blogs')
            .expect(200)
            .expect('Content-Type', /application\/json/)
    })

    test('all blogs are returned', async () => {
        const response = await api.get('/api/blogs')

        assert.strictEqual(response.body.length, initialBlogs.length)
    })

    test('verify that the unique identifier is id and not _id', async () => {
        const res = await api.get('/api/blogs')

        const blogToView = res.body[0]
        
        assert(Object.hasOwn(blogToView, "id"))
        assert(!Object.hasOwn(blogToView, "_id"))
    })

    describe('viewing a specific blog', () => {
        test('succeeds with a valid id', async () => {
            const blogsAtStart = await helper.blogsInDb()
            const blogToView = blogsAtStart[0]
            const resultBlog = await api
                .get(`/api/blogs/${blogToView.id}`)
                .expect(200)
                .expect('Content-Type', /application\/json/)

            assert.deepStrictEqual(resultBlog.body, blogToView)
        })
    })

    describe('addition of a new blog', () => {
        let userToken
        beforeEach(async () => {
            const res = await helper.tokenGenerate()
            userToken = res
        })

        test('succeeds with valid data', async () => {
            const newBlog = {
                title: 'someTitle',
                author: 'some author',
                url: 'someUrl.com',
                likes: 123,
                user: userToken.user._id
            }

            await api
                .post('/api/blogs')
                .set('Authorization', `Bearer ${userToken.token}`)
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const blogsAtEnd = await helper.blogsInDb()
            assert.strictEqual(blogsAtEnd.length, initialBlogs.length + 1)

            const contents = blogsAtEnd.map(b => b.title)
            assert(contents.includes('someTitle'))
        })
    
        test('blog with missing like property will default to value 0', async () => {
            const newBlog = {
                title: 'missingLikes',
                author: 'some author',
                url: 'someUrl.com',
                user: userToken.user._id
            }

            await api
                .post('/api/blogs')
                .set('Authorization', `Bearer ${userToken.token}`)
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const blogsAtEnd = await helper.blogsInDb()
            assert.strictEqual(blogsAtEnd.length, initialBlogs.length + 1)

            const checkVal = blogsAtEnd.find(b => b.title === 'missingLikes')
            assert.strictEqual(checkVal?.likes, 0)
        })

        test('blog without title is not added', async () => {
            const newBlog = {
                author: 'some author',
                url: 'someUrl.com',
                likes: 1,
                user: userToken.user._id
            }

            await api
                .post('/api/blogs')
                .set('Authorization', `Bearer ${userToken.token}`)
                .send(newBlog)
                .expect(400)

            const blogsAtEnd = await helper.blogsInDb()
            assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
        })

        test('blog without url is not added', async () => {
            const newBlog = {
                title: 'someTitle',
                author: 'some author',
                likes: 1,
                user: userToken.user._id
            }

            await api
                .post('/api/blogs')
                .set('Authorization', `Bearer ${userToken.token}`)
                .send(newBlog)
                .expect(400)

            const blogsAtEnd = await helper.blogsInDb()
            assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
        })

        test('fails with 401 unauthorized with unrecognized token', async () => {
            const newBlog = {
                title: 'someTitle',
                author: 'some author',
                url: 'someUrl.com',
                likes: 123,
                user: userToken.user._id
            }

            await api
                .post('/api/blogs')
                .send(newBlog)
                .expect(401)

            const blogsAtEnd = await helper.blogsInDb()
            assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
        })
    })

    describe('deletion of a blog', () => {
        let userToken
        beforeEach(async () => {
            const res = await helper.tokenGenerate()
            userToken = res
        })

        test('succeeds with status code 204 if id is valid', async () => {
            const blogsAtStart = await helper.blogsInDb()
            const blogToDelete = blogsAtStart[0]

            await Blog.findByIdAndUpdate(blogToDelete.id, { user: userToken.user._id })
            await api
                    .delete(`/api/blogs/${blogToDelete.id}`)
                    .set('Authorization', `Bearer ${userToken.token}`)
                    .expect(204)

            const blogsAtEnd = await helper.blogsInDb()

            const ids = blogsAtEnd.map(b => b.id)

            assert(!ids.includes(blogToDelete.id))

            assert.strictEqual(blogsAtEnd.length, initialBlogs.length - 1)
        })

        test('fails with 401 unauthorized with unrecognized token', async () => {
            const blogsAtStart = await helper.blogsInDb()
            const blogToDelete = blogsAtStart[0]

            await Blog.findByIdAndUpdate(blogToDelete.id, { user: userToken.user._id })
            await api
                    .delete(`/api/blogs/${blogToDelete.id}`)
                    .expect(401)

            const blogsAtEnd = await helper.blogsInDb()

            assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
        })
    })    

    describe('update of a blog', () => {
        test('succeed with update of likes', async () => {
            const blogsAtStart = await helper.blogsInDb()
            const blogToUpdate = blogsAtStart[0]
            const resultBlog = await api.
                put(`/api/blogs/${blogToUpdate.id}`)
                .send({        
                        title: "React patterns",
                        author: "Michael Chan",
                        url: "https://reactpatterns.com/",
                        likes: 10,
                })
                .expect(200)
                .expect('Content-Type', /application\/json/)

            assert.strictEqual(resultBlog.body.likes, 10)
        })
    })
})




after(async () => {
    await mongoose.connection.close()
})
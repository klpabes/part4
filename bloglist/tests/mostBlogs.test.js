const { test, describe } = require('node:test')
const assert = require('node:assert')
const mostBlogs = require('../utils/list_helper').mostBlogs
const testData = require('./data')

describe('most blogs', () => {
    test('of empty list zero', () => {
        assert.deepStrictEqual(mostBlogs(testData.emptyBloglist), {})
    })
    test('when list has only one blog equals the likes of that', () => {
        assert.deepStrictEqual(mostBlogs(testData.oneBloglist), 
        {
        author: "Michael Chan",
        counts: 1
        })
    })
    test('of a bigger list is calculated right', () => {
        assert.deepStrictEqual(mostBlogs(testData.bigBloglist), 
        {
        author: "Robert C. Martin",
        counts: 3
        })
    })
})
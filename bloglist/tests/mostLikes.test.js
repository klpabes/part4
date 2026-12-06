const { test, describe } = require('node:test')
const assert = require('node:assert')
const mostLikes = require('../utils/list_helper').mostLikes
const testData = require('./data')

describe('most likes', () => {
    test('of empty list zero', () => {
        assert.deepStrictEqual(mostLikes(testData.emptyBloglist), {})
    })
    test('when list has only one blog equals the likes of that', () => {
        assert.deepStrictEqual(mostLikes(testData.oneBloglist), 
        {
        author: "Michael Chan",
        likes: 7
        })
    })
    test('of a bigger list is calculated right', () => {
        assert.deepStrictEqual(mostLikes(testData.bigBloglist), 
        {
        author: "Edsger W. Dijkstra",
        likes: 17
        })
    })
})
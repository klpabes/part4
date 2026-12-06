const { test, describe } = require('node:test')
const assert = require('node:assert')
const favoriteBlog = require('../utils/list_helper').favoriteBlog
const testData = require('./data')

describe('favorite blog', () => {
  test('of empty list empty object', () => {
    assert.deepStrictEqual(favoriteBlog(testData.emptyBloglist), {})
  })

  test('when list has only one blog equals the likes of that', () => {
    assert.deepStrictEqual(favoriteBlog(testData.oneBloglist), {
        _id: "5a422a851b54a676234d17f7",
        title: "React patterns",
        author: "Michael Chan",
        url: "https://reactpatterns.com/",
        likes: 7,
        __v: 0
    })
  })

  test('of a bigger list is calculated right', () => {
    assert.deepStrictEqual(favoriteBlog(testData.bigBloglist), {
        _id: "5a422b3a1b54a676234d17f9",
        title: "Canonical string reduction",
        author: "Edsger W. Dijkstra",
        url: "http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html",
        likes: 12,
        __v: 0
    })
  })
})
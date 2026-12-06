const { test, describe } = require('node:test')
const assert = require('node:assert')
const totalLikes = require('../utils/list_helper').totalLikes
const testData = require('./data')

describe('total likes', () => {
    test('of empty list zero', () => {
        assert.strictEqual(totalLikes(testData.emptyBloglist), 0)
    })
    test('when list has only one blog equals the likes of that', () => {
        assert.strictEqual(totalLikes(testData.oneBloglist), 7)
    })
    test('of a bigger list is calculated right', () => {
        assert.strictEqual(totalLikes(testData.bigBloglist), 36)
    })
})
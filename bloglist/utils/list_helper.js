var _ = require('lodash')

const dummy = (blogs) => {
    return 1
}

const totalLikes = (blogs) => {
    return blogs.reduce((accu, curr) => {
        return accu + curr.likes
    }, 0)
}

const favoriteBlog = (blogs) => {
    if (blogs.length === 0) return {}
    return blogs.reduce((max, curr) => {
        return curr.likes > max.likes ? curr : max
    })
}

const mostBlogs = (blogs) => {
    if (blogs.length === 0) return {}
    const counts = _.countBy(blogs, 'author')
    const author = _.maxBy(Object.keys(counts), (name) => counts[name])
    return { author, counts: counts[author]}
}

const mostLikes = (blogs) => {
    if (blogs.length === 0) return {}
    const authorByLikes =  _.mapValues(_.groupBy(blogs, 'author'), (allBlogs) => _.sumBy(allBlogs, (b) => b.likes))
    const author = _.maxBy(Object.keys(authorByLikes), (n) => authorByLikes[n])
    return { author, likes: authorByLikes[author] }
}


module.exports = {
    dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes
}
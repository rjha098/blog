import BlogCard from '@/components/BlogCard';
import React, { useEffect } from 'react'
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

const SearchList = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const query = params.get('q')?.toLowerCase() || '';
    const { blog } = useSelector(store => store.blog);

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [query]);

    if (!blog || blog.length === 0) {
        return <div className='pt-32 text-center'>No blogs found.</div>
    }

    const filteredBlogs = blog.filter((b) => {
        const titleMatch = b.title?.toLowerCase().includes(query);
        const subtitleMatch = b.subtitle?.toLowerCase().includes(query);
        const categoryMatch = b.category?.toLowerCase() === query;
        return titleMatch || subtitleMatch || categoryMatch;
    });

    return (
        <div className='pt-32'>
            <div className='max-w-6xl mx-auto'>
                <h2 className='mb-5'>Search Results for: "{query}"</h2>
                {filteredBlogs.length === 0 ? (
                    <p>No results found.</p>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-7 my-10'>
                        {filteredBlogs.map((b) => (
                            <BlogCard key={b._id} blog={b} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default SearchList;

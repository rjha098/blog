import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React, { useRef, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button'
import JoditEditor from 'jodit-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { toast } from 'sonner'
import { setBlog } from '@/redux/blogSlice'

const UpdateBlog = () => {
  const editor = useRef(null)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { blog } = useSelector(store => store.blog)

  const { blogId: id } = useParams()
  const selectBlog = blog.find(b => b._id === id)

  // ✅ SAFE DEFAULTS (no uncontrolled warning)
  const [loading, setLoading] = useState(false)
  const [publish, setPublish] = useState(selectBlog?.isPublished || false)

  const [content, setContent] = useState(selectBlog?.description || "")
  const [previewThumbnail, setPreviewThumbnail] = useState(selectBlog?.thumbnail || "")

  const [blogData, setBlogData] = useState({
    title: selectBlog?.title || "",
    subtitle: selectBlog?.subtitle || "",
    category: selectBlog?.category || "",
    thumbnail: null,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setBlogData(prev => ({ ...prev, [name]: value }))
  }

  const selectCategory = (value) => {
    setBlogData(prev => ({ ...prev, category: value }))
  }

  const selectThumbnail = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setBlogData(prev => ({ ...prev, thumbnail: file }))
      const reader = new FileReader()
      reader.onloadend = () => setPreviewThumbnail(reader.result)
      reader.readAsDataURL(file)
    }
  }

  // ✅ UPDATE BLOG
  const updateBlogHandler = async () => {
    const formData = new FormData()
    formData.append("title", blogData.title)
    formData.append("subtitle", blogData.subtitle)
    formData.append("description", content)
    formData.append("category", blogData.category)

    if (blogData.thumbnail instanceof File) {
      formData.append("file", blogData.thumbnail)
    }

    try {
      setLoading(true)
      const res = await axios.put(
        `http://localhost:3000/api/v1/blog/${id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      )

      if (res.data.success) {
        toast.success(res.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error("Update failed")
    } finally {
      setLoading(false)
    }
  }

  // ✅ PUBLISH / UNPUBLISH
  const togglePublishUnpublish = async (action) => {
    try {
      const res = await axios.patch(
        `http://localhost:3000/api/v1/blog/${id}`,
        null,
        {
          params: { action },
          withCredentials: true,
        }
      )

      if (res.data.success) {
        setPublish(!publish)
        toast.success(res.data.message)
        navigate('/dashboard/your-blog')
      }
    } catch (error) {
      console.log(error)
      toast.error("Action failed")
    }
  }

  // ✅ DELETE BLOG
  const deleteBlog = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:3000/api/v1/blog/delete/${id}`,
        { withCredentials: true }
      )

      if (res.data.success) {
        dispatch(setBlog(blog.filter(b => b._id !== id)))
        toast.success(res.data.message)
        navigate('/dashboard/your-blog')
      }
    } catch (error) {
      console.log(error)
      toast.error("Delete failed")
    }
  }

  return (
    <div className='pb-10 px-3 pt-20 md:ml-[320px]'>
      <div className='max-w-6xl mx-auto mt-8'>
        <Card className="w-full bg-white dark:bg-gray-800 p-5 space-y-4">

          <h1 className='text-4xl font-bold'>Basic Blog Information</h1>
          <p>Edit your blog and publish when ready.</p>

          <div className="space-x-2">
            <Button onClick={() => togglePublishUnpublish(publish ? "false" : "true")}>
              {publish ? "UnPublish" : "Publish"}
            </Button>
            <Button variant="destructive" onClick={deleteBlog}>Remove Blog</Button>
          </div>

          <div>
            <Label>Title</Label>
            <Input name="title" value={blogData.title} onChange={handleChange} />
          </div>

          <div>
            <Label>Subtitle</Label>
            <Input name="subtitle" value={blogData.subtitle} onChange={handleChange} />
          </div>

          <div>
            <Label>Description</Label>
            <JoditEditor ref={editor} value={content} onChange={setContent} />
          </div>

          <div>
            <Label>Category</Label>
            <Select value={blogData.category} onValueChange={selectCategory}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Category</SelectLabel>
                  <SelectItem value="Web Development">Web Development</SelectItem>
                  <SelectItem value="Digital Marketing">Digital Marketing</SelectItem>
                  <SelectItem value="Blogging">Blogging</SelectItem>
                  <SelectItem value="Photography">Photography</SelectItem>
                  <SelectItem value="Cooking">Cooking</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Thumbnail</Label>
            <Input type="file" accept="image/*" onChange={selectThumbnail} />
            {previewThumbnail && <img src={previewThumbnail} className="w-64 mt-2" />}
          </div>

          <div className='flex gap-3'>
            <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={updateBlogHandler}>
              {loading ? "Please wait..." : "Save"}
            </Button>
          </div>

        </Card>
      </div>
    </div>
  )
}

export default UpdateBlog

import { Card } from "@/components/ui/card";
import React, { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setBlog } from "@/redux/blogSlice";
import { Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { BsThreeDotsVertical } from "react-icons/bs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const YourBlog = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { blog } = useSelector((store) => store.blog);

  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  const getOwnBlog = async () => {
    try {
      const res = await axios.get(
        `${API_BASE}/api/v1/blog/get-own-blogs`,
        { withCredentials: true }
      );

      if (res?.data?.success) {
        dispatch(setBlog(res.data.blogs || []));
      } else {
        toast.error("Failed to load blogs");
      }
    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        toast.error("Login expired, please login again");
        navigate("/login");
      } else {
       
      }
    }
  };

  // ===== DELETE BLOG =====
  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      const res = await axios.delete(
        `${API_BASE}/api/v1/blog/delete/${id}`,
        { withCredentials: true }
      );

      if (res?.data?.success) {
        // Redux state update bina page refresh ke
        const updatedBlogs = blog.filter((b) => b._id !== id);
        dispatch(setBlog(updatedBlogs));
        toast.success(res.data.message || "Blog deleted");
      }
    } catch (error) {
      console.error(error);
      toast.error("Delete failed");
    }
  };

  useEffect(() => {
    getOwnBlog();
  }, []);

  const formatDate = (item) => {
    if (!item?.createdAt) return "";
    return new Date(item.createdAt).toLocaleDateString("en-GB");
  };

  return (
    <div className="pb-10 pt-20 md:ml-[320px] min-h-screen">
      <div className="max-w-6xl mx-auto mt-8">
        <Card className="w-full p-5 space-y-2 dark:bg-gray-800 overflow-x-auto">
          <Table>
            <TableCaption>A list of your recent blogs.</TableCaption>

            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {blog?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No blogs found
                  </TableCell>
                </TableRow>
              )}

              {blog?.map((item) => (
                <TableRow key={item._id}>
                  <TableCell className="flex gap-4 items-center">
                    {item.thumbnail && (
                      <img
                        src={item.thumbnail}
                        alt="thumb"
                        className="w-20 rounded-md hidden md:block"
                      />
                    )}
                    <h1
                      className="cursor-pointer hover:underline"
                      onClick={() => navigate(`/blogs/${item._id}`)}
                    >
                      {item.title}
                    </h1>
                  </TableCell>

                  <TableCell>{item.category}</TableCell>
                  <TableCell>{formatDate(item)}</TableCell>

                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <BsThreeDotsVertical />
                      </DropdownMenuTrigger>

                      <DropdownMenuContent className="w-[180px]">
                        <DropdownMenuItem
                          onClick={() =>
                            navigate(`/dashboard/write-blog/${item._id}`)
                          }
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          className="text-red-500"
                          onClick={() => deleteBlog(item._id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default YourBlog;
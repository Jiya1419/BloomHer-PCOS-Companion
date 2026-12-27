import React, { useState, useEffect } from "react";
import { CommunityPost, UserProfile } from "../types";
import { Heart, MessageCircle, Send, PlusCircle, Tag } from "lucide-react";
import { fetchCommunityPostsFromFirestore, saveCommunityPostToFirestore } from "../firebase";

interface CommunityBoardProps {
  currentUser: any;
  profile: UserProfile;
}

export default function CommunityBoard({ currentUser, profile }: CommunityBoardProps) {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newPostText, setNewPostText] = useState("");
  const [newPostTags, setNewPostTags] = useState("General");
  const [loading, setLoading] = useState(false);
  
  // Comment states mapped by post ID
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  const fetchPosts = async () => {
    try {
      let fetched = await fetchCommunityPostsFromFirestore();
      if (fetched.length === 0) {
        // Seed default community posts
        const defaultPosts: CommunityPost[] = [
          {
            id: "1",
            author: "Anonymous Butterfly",
            content: "Sharing some hope! After 6 months of gluten-free / low GI diets and yoga daily, I finally got my period naturally! Don't lose hope girls, we got this! 🌸💖",
            timestamp: "2026-07-15T18:30:00Z",
            likes: 24,
            likedBy: [],
            comments: [
              {
                id: "101",
                author: "Anonymous Sunflower",
                content: "Oh wow! That is amazing. Did you do high intensity workout or just yoga?",
                timestamp: "2026-07-15T19:00:00Z"
              },
              {
                id: "102",
                author: "Anonymous Butterfly",
                content: "Mostly slow weighted workouts and restorative yoga! Heavy HIIT was spiking my cortisol.",
                timestamp: "2026-07-15T19:30:00Z"
              }
            ],
            tags: ["Success Story", "Diet", "Yoga"]
          },
          {
            id: "2",
            author: "Anonymous Lotus",
            content: "Does anyone else suffer from crazy sugar cravings right before their predicted cycle? Any tips on PCOS-friendly snacks? 🍫😭",
            timestamp: "2026-07-14T10:00:00Z",
            likes: 12,
            likedBy: [],
            comments: [
              {
                id: "201",
                author: "Anonymous Rose",
                content: "Apple slices with peanut butter and cinnamon helps me! Cinnamon is also great for insulin sensitivity.",
                timestamp: "2026-07-14T10:45:00Z"
              },
              {
                id: "202",
                author: "Anonymous Orchid",
                content: "Chia pudding made with almond milk and berries! Tastes super sweet but doesn't spike sugar.",
                timestamp: "2026-07-14T11:15:00Z"
              }
            ],
            tags: ["Cravings", "SnackTips", "InsulinResistance"]
          }
        ];
        for (const p of defaultPosts) {
          await saveCommunityPostToFirestore(p);
        }
        fetched = defaultPosts;
      }
      setPosts(fetched);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    setLoading(true);
    try {
      const authorName = profile?.name ? "Anonymous " + profile.name.split(" ")[0] : "Anonymous Sister";
      const newPost: CommunityPost = {
        id: "post_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        author: authorName,
        content: newPostText,
        timestamp: new Date().toISOString(),
        likes: 0,
        likedBy: [],
        comments: [],
        tags: newPostTags.split(",").map(t => t.trim())
      };

      await saveCommunityPostToFirestore(newPost);
      setNewPostText("");
      setNewPostTags("General");
      await fetchPosts();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLikePost = async (id: string) => {
    try {
      const postToLike = posts.find(p => p.id === id);
      if (!postToLike) return;

      const updatedLikedBy = postToLike.likedBy || [];
      const userHasLiked = updatedLikedBy.includes(currentUser.uid);

      let nextLikedBy;
      let nextLikes;

      if (userHasLiked) {
        nextLikedBy = updatedLikedBy.filter(uid => uid !== currentUser.uid);
        nextLikes = Math.max(0, postToLike.likes - 1);
      } else {
        nextLikedBy = [...updatedLikedBy, currentUser.uid];
        nextLikes = postToLike.likes + 1;
      }

      const nextPost = {
        ...postToLike,
        likes: nextLikes,
        likedBy: nextLikedBy
      };

      await saveCommunityPostToFirestore(nextPost);
      await fetchPosts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    try {
      const postToComment = posts.find(p => p.id === postId);
      if (!postToComment) return;

      const commenterName = profile?.name ? "Anonymous " + profile.name.split(" ")[0] : "Anonymous Sister";
      const newComment = {
        id: "comment_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        author: commenterName,
        content: text,
        timestamp: new Date().toISOString()
      };

      const nextPost = {
        ...postToComment,
        comments: [...(postToComment.comments || []), newComment]
      };

      await saveCommunityPostToFirestore(nextPost);
      setCommentInputs(prev => ({ ...prev, [postId]: "" }));
      await fetchPosts();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Community Banner */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal">Anonymous PCOS Circle</h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Share journeys, recipes, weight loss struggles and support sisters anonymously.</p>
      </div>

      {/* Write a post form card */}
      <form onSubmit={handleCreatePost} className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
          <PlusCircle className="w-5 h-5 text-bloom-pink-dark" />
          <span>Post anonymously to the sisterhood</span>
        </h3>

        <textarea
          id="post-text-input"
          value={newPostText}
          onChange={(e) => setNewPostText(e.target.value)}
          placeholder="Share your struggles, recipe breakthroughs, weight goals or motivational tips..."
          className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl text-xs text-bloom-charcoal h-24 focus:outline-none focus:ring-1 focus:ring-bloom-pink"
          required
        />

        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <Tag className="w-4 h-4 text-bloom-charcoal/40 absolute left-3 top-3.5" />
            <input
              id="post-tags-input"
              type="text"
              value={newPostTags}
              onChange={(e) => setNewPostTags(e.target.value)}
              placeholder="Tags (comma separated, e.g. Success, Diet, Yoga)"
              className="w-full pl-9 pr-3 py-2.5 bg-bloom-lavender-light border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none focus:ring-1 focus:ring-bloom-pink"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !newPostText.trim()}
            className="px-5 py-3 bg-linear-to-r from-bloom-pink-dark to-bloom-purple-dark text-white font-bold text-xs rounded-xl shadow-md hover:opacity-95 active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-3.5 h-3.5" /> Publish
          </button>
        </div>
      </form>

      {/* Feed list */}
      <div className="space-y-5">
        {posts.map(post => (
          <div key={post.id} className="bg-white rounded-3xl border border-bloom-purple-light p-5 space-y-4 shadow-xs hover:border-bloom-pink/20 transition-all duration-300">
            {/* Header / Author */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-bloom-pink-light border border-bloom-pink/40 flex items-center justify-center font-serif text-sm font-bold text-bloom-pink-dark">
                  {post.author.charAt(10) || "🌸"}
                </div>
                <div>
                  <span className="text-xs font-bold text-bloom-charcoal block">{post.author}</span>
                  <span className="text-[9px] text-bloom-charcoal/40 block">
                    {new Date(post.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex gap-1">
                {post.tags.map(tag => (
                  <span key={tag} className="text-[8px] font-bold text-bloom-purple-dark bg-bloom-purple-light/50 border border-bloom-purple-light px-2 py-0.5 rounded-full uppercase">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Post Content */}
            <p className="text-xs text-bloom-charcoal/90 leading-relaxed whitespace-pre-wrap">
              {post.content}
            </p>

            {/* Like & Comments Stats Buttons */}
            <div className="flex gap-4 border-y border-bloom-purple-light py-2 px-1">
              <button
                onClick={() => handleLikePost(post.id)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-bloom-charcoal/60 hover:text-bloom-pink-dark transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${post.likes > 0 ? "fill-bloom-pink-dark text-bloom-pink-dark" : ""}`} />
                <span>{post.likes} Likes</span>
              </button>

              <div className="flex items-center gap-1.5 text-[11px] font-bold text-bloom-charcoal/60">
                <MessageCircle className="w-4 h-4" />
                <span>{post.comments.length} Comments</span>
              </div>
            </div>

            {/* Comments list */}
            {post.comments.length > 0 && (
              <div className="space-y-2.5 bg-bloom-lavender-light/30 p-4 rounded-2xl border border-bloom-purple-light/40">
                {post.comments.map(comment => (
                  <div key={comment.id} className="text-xs space-y-1.5 border-b border-bloom-purple-light/20 pb-2 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-bloom-charcoal/80 text-[10px]">{comment.author}</span>
                      <span className="text-[8px] text-bloom-charcoal/40">
                        {new Date(comment.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-bloom-charcoal/70 leading-relaxed">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Input Form */}
            <div className="flex gap-2">
              <input
                id={`comment-input-${post.id}`}
                type="text"
                placeholder="Write a supportive comment..."
                value={commentInputs[post.id] || ""}
                onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                className="flex-1 px-3.5 py-2.5 bg-bloom-lavender-light/50 border border-bloom-purple/40 rounded-xl text-[11px] text-bloom-charcoal focus:outline-none focus:ring-1 focus:ring-bloom-pink"
              />
              <button
                onClick={() => handleAddComment(post.id)}
                className="px-3 bg-bloom-pink-light border border-bloom-pink hover:bg-bloom-pink hover:text-white text-bloom-pink-dark rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

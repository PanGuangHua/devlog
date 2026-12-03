import ReactMarkdown from 'react-markdown' // 把 Markdown 字符串转成 React 元素
import remarkGfm from 'remark-gfm' // 扩展 Markdown 语法：表格、删除线 ~~x~~、任务列表 - [x]、自动链接
import rehypeSanitize from 'rehype-sanitize' // 过滤 HTML，防止 XSS 注入
import rehypeHighlight from 'rehype-highlight' // 给代码块加语法高亮的 <span> 类名
import 'highlight.js/styles/github-dark.css' // 高亮所需的 CSS 主题（这里用 GitHub 风格）

/** 插件顺序即安全策略：sanitize 先洗输入，highlight 后加类名（自己生成的，安全）。 */
export default function MarkdownView({ content }: { content: string }) {
  return (
    <div
      className="max-w-none break-words text-sm leading-7 text-slate-300
        [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-white
        [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white
        [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-100
        [&_p]:my-3
        [&_a]:text-indigo-400 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-indigo-300
        [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
        [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
        [&_li]:my-1 [&_li]:marker:text-slate-500
        [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-indigo-500/50 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400
        [&_hr]:my-6 [&_hr]:border-white/10
        [&_strong]:font-semibold [&_strong]:text-white
        [&_em]:italic [&_em]:text-slate-200
        [&_code]:rounded [&_code]:bg-white/[0.08] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-indigo-300
        [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-white/10 [&_pre]:bg-[#0d1117] [&_pre]:p-4
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit
        [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm
        [&_th]:border [&_th]:border-white/10 [&_th]:bg-white/[0.04] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-slate-200
        [&_td]:border [&_td]:border-white/10 [&_td]:px-3 [&_td]:py-2
        [&_img]:my-4 [&_img]:rounded-lg
      "
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize, rehypeHighlight]}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
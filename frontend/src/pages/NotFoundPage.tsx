import { Link } from 'react-router-dom'
function NotFoundPage(){
    return (
        <div>
            <h1>404</h1>
            <p>页面不存在</p>
            <Link to="/tasks">回任务列表</Link>
        </div>
    )
}

export default NotFoundPage
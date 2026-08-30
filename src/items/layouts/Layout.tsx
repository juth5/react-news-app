import { Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div className='py-[20px]'>
      <div className="max-w-5xl mx-auto">
        <Outlet />
      </div>
    </div>
  )
}

export default Layout

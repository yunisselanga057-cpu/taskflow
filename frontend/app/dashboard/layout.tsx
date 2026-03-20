'use client'
import { useState } from "react"
import { Sidebar } from "@/components/sidebar"

export default function LayoutDashboard({
    children,
}:{
    children:React.ReactNode
}){
    const [sidebarAberta,setSidebarAberta] = useState(false)
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <Sidebar onToggle={setSidebarAberta}/>
            <div className={`flex flex-col min-h-screen transition-all duration-300 ${sidebarAberta ? 'ml-52' : 'ml-16'}`}>
                
                 {children}
            </div>
           
         </div>
    )
}
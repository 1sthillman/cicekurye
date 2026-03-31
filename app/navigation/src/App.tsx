import NavigationMenu from './sections/NavigationMenu'
import BokehBackground from './sections/BokehBackground'
import './App.css'

function App() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Bokeh Background */}
      <BokehBackground />
      
      {/* Main Content */}
      <div className="relative z-10">
        <NavigationMenu />
      </div>
    </div>
  )
}

export default App

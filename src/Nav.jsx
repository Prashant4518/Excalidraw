
const Nav = ({setTool}) => {
  return (
    <nav className="navbar w-full h-20 flex justify-between items-center px-10 items-between mb-3 pt-2">
      <button className="w-8 h-8 bg-gray-200 border hover:scale-95 cursor-pointer">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M3 4H21V6H3V4ZM3 11H21V13H3V11ZM3 18H21V20H3V18Z"></path>
        </svg>
      </button>

      <ul className="w-1/2 h-10 bg-white border-1 rounded  m-auto flex justify-around items-center ">
      <button className="border-r pr-5"><i class="ri-lock-2-fill"></i></button>
        <li className="text-2xl" onClick={()=>{setTool("pencil")}}>
          <i class="ri-edit-2-line"></i>
        </li>
        <li className="text-2xl" onClick={()=>{setTool("eraser")}}>
          <i class="ri-eraser-line"></i>
        </li>
        <li className="text-2xl "onClick={()=>{setTool("arrow")}}>
          <i class="ri-arrow-right-line"></i>
        </li>
        <li className="text-2xl "onClick={()=>{setTool("rectangle")}}>
          <i class="ri-square-line"></i>
        </li>
        <li className="text-2xl " onClick={()=>{setTool("text")}}>
          <i class="ri-font-size-ai"></i>
        </li>
        <button className="border-l pl-5"><i class="ri-shapes-line"></i></button>
        
      </ul>

      <button className="bg-blue-600 text-white px-4 py-2 rounded mr-5 hover:bg-blue-700">
        Share
      </button>
      <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
        Library
      </button>
    
    </nav>
  );
};

export default Nav;

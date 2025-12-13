import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center h-screen bg-black px-4">
      
      <div className="flex-1 flex justify-center items-center px-4">
        <div className="text-center md:text-left">
          <h1 className="text-white font-extrabold text-5xl md:text-7xl mb-4 drop-shadow">
            Spark Change <br /> Together.
          </h1>
          <h2 className="text-lg md:text-xl font-medium text-gray-200 max-w-2xl mb-2">
            Be the change you want to see in the world.
          </h2>
          <h3 className="text-lg md:text-xl font-medium text-gray-300 max-w-2xl mb-6">
            Start a campaign today.
          </h3>

          <Link
            to="/create" 
            className="inline-block mt-4 px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white text-lg rounded shadow transition"
          >
            Get Started
          </Link>
        </div>
      </div>

      <div className="flex-1 h-1/2 md:h-full p-2 md:p-4">
        <img
          src="/CrowdSpark.png"
          alt="CrowdSpark"
          className="w-full h-full object-cover rounded-lg shadow-sm"
        />
      </div>
    </div>
  );
};

export default HomePage;

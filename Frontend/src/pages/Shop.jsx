import React, { useContext } from "react";
import ProductCard from "../components/ProductCard";
import { Check, Heart } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { UserContext } from "../context/UserContext";

const Shop = ({
  activeMainCategory,
  setActiveMainCategory,
  activeCategory,
  setActiveCategory,
  filteredProducts,
}) => {
  const { user, isLoggedIn } = useContext(UserContext);
  const isAdmin = isLoggedIn && user?.role === "admin";
  const mainCategories = [
    {
      id: "all",
      name: "All",
      image:
        "images/all..jpg",
    },
    {
      id: "torans",
      name: "Torans/Bandarwaals",
      image:
        "images/toran.jpeg",
    },
    {
      id: "hangings",
      name: "Siders/Hangings",
      image:
        "images/i3.webp",
    },
    {
      id: "rangolis",
      name: "MDF Rangolis",
      image:
        "images/i2.avif",
    },
    {
      id: "candles",
      name: "Scented Candles",
      image:
        "https://irishomefragrances.com/cdn/shop/products/INAC8147LA_1.jpg?v=1751867752&width=2048",
    },
    {
      id: "backdrops",
      name: "Backdrops",
      image:
        "images/Lotus_Hangings.webp",
    },
    {
      id: "gifts",
      name: "Gift Items",
      image:
        "images/image copy.png",
    },
    {
      id: "other",
      name: "Other",
      image:
        "images/other.jpg",
    },
  ];

  // Specific Subcategories mapping based on Main Category
  const subCategoriesMap = {
    "Torans/Bandarwaals": ["All", "Marigold", "Pearl", "Beads", "Embroidered", "Other"],
    "Siders/Hangings": [
      "All",
      "Metal",
      "Mirror Work",
      "Peacock",
      "Traditional",
      "Other",
    ],
    "MDF Rangolis": [
      "All",
      "Geometric",
      "Floral",
      "Peacock Design",
      "Portable",
      "Other",
    ],
    "Scented Candles": [
      "All",
      "Soy Wax",
      "Decorative",
      "Jar Candles",
      "Stands",
      "Other",
    ],
    Backdrops: ["All", "Religious", "Curtains", "Floral Panels", "Decor", "Other"],
    "Gift Items": ["All", "Kurtis", "Laddu Gopal Dresses", "Idols", "Hampers", "Other"],
    "Other": ["All", "Other"],
  };
  // Get relevant subcategories or default to empty array
  const currentSubCategories =
    subCategoriesMap[activeMainCategory] ||
    subCategoriesMap["Torans/Bandarwaals"];

  const shopContent = (
    <>
      {/* HEADER + MAIN CATEGORIES */}
      <div className="items-center md:flex-row md:justify-between mb-8 sm:mb-10 md:mb-12 animate-fadeIn">
        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-gray-900 mb-4 sm:mb-6 md:mb-0 text-center">
          Categories
        </h1><br></br>

        {/* MAIN CATEGORY CIRCLES */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 w-full">
          {mainCategories.map((mainCat) => (
            <button
              key={mainCat.name}
              onClick={() => setActiveMainCategory(mainCat.name)}
              className="group flex flex-col items-center gap-2 sm:gap-3 transition-all duration-300"
            >
              <div
                className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-30 lg:h-30 rounded-full overflow-hidden shadow-lg border-4 transition-all duration-300 transform group-hover:scale-110 
                  ${
                    activeMainCategory === mainCat.name
                      ? "border-pink-600 scale-110 ring-4 ring-pink-100"
                      : "border-white hover:border-pink-200"
                  }
                `}
              >
                <img
                  src={mainCat.image}
                  alt={mainCat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125"
                />
                <div
                  className={`absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors ${
                    activeMainCategory === mainCat.name ? "bg-black/0" : ""
                  }`}
                ></div>

                {/* Active Indicator Icon Overlay */}
                {activeMainCategory === mainCat.name && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <Check className="w-6 h-6 sm:w-8 sm:h-8 text-white drop-shadow-lg animate-scaleIn" />
                  </div>
                )}
              </div>

              <span
                className={`font-medium text-xs sm:text-sm md:text-base text-center max-w-[100px] sm:max-w-[120px] md:max-w-[140px] leading-tight transition-colors duration-300
                ${
                  activeMainCategory === mainCat.name
                    ? "text-pink-600 font-bold"
                    : "text-gray-700 group-hover:text-pink-500"
                }
              `}
              >
                {mainCat.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* SUB CATEGORY FILTERS */}
      <div className="flex gap-3 overflow-x-auto pb-2 w-full md:w-auto">
        {currentSubCategories.map((cat, idx) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{ animationDelay: `${idx * 50}ms` }}
            className={`animate-fadeInUp px-5 py-2 rounded-full text-sm whitespace-nowrap transition-all duration-300 border
              ${
                activeCategory === cat
                  ? "bg-pink-600 text-white border-pink-600 shadow-md scale-105"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
              }
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* PRODUCTS GRID */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 text-gray-500 animate-fadeIn">
          <p className="text-xl">No products found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-10">
          {filteredProducts.map((product, idx) => (
            <div
              key={product.id}
              className="animate-fadeInUp"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </>
  );

  if (isAdmin) {
    return <AdminLayout>{shopContent}</AdminLayout>;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      {shopContent}
    </main>
  );
};

export default Shop;

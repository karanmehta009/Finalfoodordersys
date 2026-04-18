import { useEffect, useState } from "react";
import { getFoods } from "../services/foodService";
import { addToCart } from "../services/cartService";
import { getCategories } from "../services/categoryService";
import "./MenuPage.css";

function MenuPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]); // Initialize as empty array
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    fetchFoods();
    fetchCategories();
  }, []);

  const fetchFoods = async () => {
    try {
      const res = await getFoods();
      setFoods(res.data.foods);
      setLoadingFoods(false);
    } catch (error) {
      console.error("Error fetching foods:", error);
      setLoadingFoods(false); // Stop loading in case of error
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data.categories || []); // Ensure categories are set to empty array if undefined
      setLoadingCategories(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setLoadingCategories(false); // Stop loading in case of error
    }
  };

  const handleAddToCart = async (id) => {
    await addToCart({ foodId: id, quantity: 1 });
    alert("Added to Cart");
  };

  // FILTER LOGIC
  const filteredFoods = foods.filter((food) => {
    const matchSearch = food.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      selectedCategory === "all" ||
      food.category?._id === selectedCategory;

    return matchSearch && matchCategory;
  });

  return (
    <div className="menu-container">
      {/* HEADER */}
      <div className="menu-header">
        <h1>🍽 Explore Food</h1>

        <input
          type="text"
          placeholder="Search food..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="menu-search"
        />
      </div>

      {/* CATEGORY FILTER */}
      <div className="menu-filters">
        <button
          className={selectedCategory === "all" ? "active" : ""}
          onClick={() => setSelectedCategory("all")}
        >
          All
        </button>

        {loadingCategories ? (
          <p>Loading categories...</p>
        ) : (
          categories?.length > 0 ? (
            categories.map((cat) => (
              <button
                key={cat._id}
                className={selectedCategory === cat._id ? "active" : ""}
                onClick={() => setSelectedCategory(cat._id)}
              >
                {cat.name}
              </button>
            ))
          ) : (
            <p>No categories available.</p>
          )
        )}
      </div>

      {/* GRID */}
      <div className="menu-grid">
        {loadingFoods ? (
          <p>Loading foods...</p>
        ) : filteredFoods.length === 0 ? (
          <p>No foods found</p>
        ) : (
          filteredFoods.map((food) => (
            <div key={food._id} className="menu-card">
              <div className="menu-img">
                <img
                  src={`https://source.unsplash.com/400x300/?food,${food.name}`}
                  alt={food.name}
                />
              </div>

              <div className="menu-body">
                <h3>{food.name}</h3>
                <p className="category">{food.category?.name}</p>
                <p className="price">₹{food.price}</p>

                <button
                  className="add-btn"
                  onClick={() => handleAddToCart(food._id)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MenuPage;
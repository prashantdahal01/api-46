import React, { useState } from "react";
import { NavLink } from "react-router-dom";

const ProductListPage: React.FC = () => {
  const [productDetail] = useState({
    _id: 123,
    name: "Product One",
    slug: "product_one",
  });

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-2">{productDetail.name}</h2>
      <NavLink
        to="/test"
        className="text-blue-600 hover:text-blue-800 underline"
      >
        {productDetail.slug}
      </NavLink>
    </div>
  );
};

export default ProductListPage;

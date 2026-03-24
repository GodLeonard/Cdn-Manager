"use client";

import React from "react";

const Card = ({value1,value2 }: {  value1: string, value2: string }) => {
  return (
    <div className="bg-white w-1/3 shadow-md rounded-lg p-4">
      <h3 className="text-lg text-gray-800 font-bold">{value1}</h3>
      <p className="text-gray-600">{value2}</p>
      <button className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">View Details</button>
    </div>
  );
};

export default Card;
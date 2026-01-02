// src/pages/Menu.jsx
import React, { useState } from 'react';
import useMenu from '../hooks/useMenu';
import useCart from '../hooks/useCart';
import { formatCurrency } from '../utils/helpers';
import { useUser } from '@clerk/clerk-react';

const Menu = () => {
  const {
    menuItems,
    isLoading: isMenuLoading,
    error: menuError,
  } = useMenu();

  const { isSignedIn, user } = useUser();
  const { addToCart } = useCart();

  const [isAdding, setIsAdding] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleAddToCart = async (item) => {
    try {
      setIsAdding(item.id);

      await addToCart({
        ...item,
        userId: user.id,      // ✅ 必要
        menuItemId: item.id,  // ✅ 必要
        quantity: 1,
      });

      setFeedback({
        type: 'success',
        message: `${item.name} 已加入購物車！`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message,
      });
    } finally {
      setIsAdding(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  // 載入中
  if (isMenuLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // 錯誤
  if (menuError) {
    return (
      <div className="alert alert-error shadow-lg">
        <span>載入菜單資料時發生錯誤：{menuError}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          className={`alert ${
            feedback.type === 'error' ? 'alert-error' : 'alert-success'
          }`}
        >
          <span>{feedback.message}</span>
        </div>
      )}

      <h1 className="text-3xl font-bold">美味菜單</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <div key={item.id} className="card bg-base-100 shadow-xl">
            <figure>
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-48 object-cover"
              />
            </figure>

            <div className="card-body">
              <h2 className="card-title">{item.name}</h2>
              <p>{item.description}</p>

              <p className="text-lg font-semibold">
                {formatCurrency(item.price)}
              </p>

              <div className="card-actions justify-end">
                <button
                  className="btn btn-primary"
                  disabled={!isSignedIn || isAdding === item.id}
                  onClick={() => handleAddToCart(item)}
                >
                  {isAdding === item.id
                    ? '加入中...'
                    : isSignedIn
                    ? '加入購物車'
                    : '請先登入'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;


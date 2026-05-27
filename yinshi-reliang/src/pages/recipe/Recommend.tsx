import { useState } from 'react';
import { Heart, Clock, ChefHat, Flame, Beef, Droplets, Wheat, Star, Filter } from 'lucide-react';
import { Card, Button, Tag, Select, Badge, Modal, List } from 'antd';
import { useAppStore } from '@/store';
import { Recipe } from '@/types';

const { Option } = Select;

export default function RecipeRecommend() {
  const { recipes, toggleRecipeFavorite } = useAppStore();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [filter, setFilter] = useState('all');

  const filteredRecipes = recipes.filter((recipe) => {
    if (filter === 'favorite') return recipe.isFavorite;
    if (filter === 'easy') return recipe.difficulty === 'easy';
    if (filter === 'highProtein') return recipe.nutrition.protein > 30;
    return true;
  });

  const difficultyColors = {
    easy: 'green',
    medium: 'orange',
    hard: 'red',
  };

  const difficultyLabels = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">食谱推荐</h1>
        <div className="flex items-center gap-4">
          <Select value={filter} onChange={setFilter} className="w-40" prefix={<Filter size={16} />}>
            <Option value="all">全部食谱</Option>
            <Option value="favorite">我的收藏</Option>
            <Option value="easy">简单易做</Option>
            <Option value="highProtein">高蛋白</Option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => (
          <Card
            key={recipe.id}
            className="border-0 shadow-md hover:shadow-lg transition-shadow overflow-hidden group"
            styles={{ body: { padding: 0 } }}
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={recipe.image}
                alt={recipe.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200';
                }}
              />
              <button
                onClick={() => toggleRecipeFavorite(recipe.id)}
                className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-md"
              >
                <Heart
                  size={18}
                  className={recipe.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}
                />
              </button>
              <div className="absolute bottom-3 left-3">
                <Tag color={difficultyColors[recipe.difficulty]} className="m-0">
                  {difficultyLabels[recipe.difficulty]}
                </Tag>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-gray-800 text-lg">{recipe.name}</h3>
              </div>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{recipe.description}</p>

              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  <span>{recipe.cookTime}分钟</span>
                </div>
                <div className="flex items-center gap-1">
                  <Flame size={14} className="text-orange-500" />
                  <span>{recipe.nutrition.calories} kcal</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1 text-xs">
                  <Beef size={12} className="text-blue-500" />
                  <span className="text-gray-600">{recipe.nutrition.protein}g</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Droplets size={12} className="text-amber-500" />
                  <span className="text-gray-600">{recipe.nutrition.fat}g</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Wheat size={12} className="text-purple-500" />
                  <span className="text-gray-600">{recipe.nutrition.carbs}g</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {recipe.tags.map((tag) => (
                  <Tag key={tag} className="m-0 text-xs">
                    {tag}
                  </Tag>
                ))}
              </div>

              <Button
                type="primary"
                block
                onClick={() => setSelectedRecipe(recipe)}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                查看详情
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        title={
          <div className="flex items-center gap-3">
            <ChefHat size={24} className="text-emerald-500" />
            <span className="font-bold text-lg">{selectedRecipe?.name}</span>
          </div>
        }
        open={!!selectedRecipe}
        onCancel={() => setSelectedRecipe(null)}
        footer={null}
        width={700}
      >
        {selectedRecipe && (
          <div className="mt-4">
            <img
              src={selectedRecipe.image}
              alt={selectedRecipe.name}
              className="w-full h-56 object-cover rounded-lg mb-6"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/700x250';
              }}
            />

            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <Flame size={20} className="text-orange-500 mx-auto mb-1" />
                <p className="font-bold text-orange-600">{selectedRecipe.nutrition.calories}</p>
                <p className="text-xs text-gray-500">kcal</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Beef size={20} className="text-blue-500 mx-auto mb-1" />
                <p className="font-bold text-blue-600">{selectedRecipe.nutrition.protein}g</p>
                <p className="text-xs text-gray-500">蛋白质</p>
              </div>
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <Droplets size={20} className="text-amber-500 mx-auto mb-1" />
                <p className="font-bold text-amber-600">{selectedRecipe.nutrition.fat}g</p>
                <p className="text-xs text-gray-500">脂肪</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <Wheat size={20} className="text-purple-500 mx-auto mb-1" />
                <p className="font-bold text-purple-600">{selectedRecipe.nutrition.carbs}g</p>
                <p className="text-xs text-gray-500">碳水</p>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold text-gray-800 mb-3">食材清单</h4>
              <div className="grid grid-cols-2 gap-2">
                {selectedRecipe.ingredients.map((ing, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    <span className="text-gray-700 text-sm">
                      {ing.name} {ing.quantity} {ing.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-800 mb-3">制作步骤</h4>
              <List
                dataSource={selectedRecipe.steps}
                renderItem={(step, index) => (
                  <List.Item className="border-0 py-2">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="text-gray-700">{step}</span>
                    </div>
                  </List.Item>
                )}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Clock, TrendingUp, X, ChevronDown } from 'lucide-react';
import { Input, AutoComplete, Tag, Button, Empty } from 'antd';
import { useAppStore } from '@/store';
import { FOOD_CATEGORIES, FOOD_CATEGORY_META, FoodCategory } from '@/types';
import { ALPHABET_INDEX } from '@/utils/search';

interface FoodSearchProps {
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (keyword: string) => void;
  placeholder?: string;
  showSuggestions?: boolean;
  showHistory?: boolean;
  showHot?: boolean;
  showCategories?: boolean;
  showAlphabet?: boolean;
  size?: 'small' | 'middle' | 'large';
  className?: string;
}

export function FoodSearch({
  value,
  onChange,
  onSearch,
  placeholder = '搜索食物名称、拼音或首字母...',
  showSuggestions = true,
  showHistory = true,
  showHot = true,
  showCategories = true,
  showAlphabet = false,
  size = 'large',
  className = '',
}: FoodSearchProps) {
  const { 
    getSearchSuggestions, 
    getHotSearches, 
    getSearchHistory, 
    addToSearchHistory,
    removeFromSearchHistory,
    clearSearchHistory,
    getOfficialFoodCount,
    getCustomFoodCount,
  } = useAppStore();
  
  const [inputValue, setInputValue] = useState(value || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<any>(null);

  const hotSearches = useMemo(() => getHotSearches(), [getHotSearches]);

  useEffect(() => {
    if (value !== undefined) {
      setInputValue(value);
    }
  }, [value]);

  useEffect(() => {
    refreshSearchHistory();
  }, []);

  const refreshSearchHistory = () => {
    setSearchHistory(getSearchHistory());
  };

  const suggestions = useMemo(() => {
    if (showSuggestions && inputValue.trim()) {
      const results = getSearchSuggestions(inputValue, 8);
      return results.map((item: any) => ({
        value: item.label,
        key: item.value,
        label: (
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2">
              <Search size={14} className="text-gray-400" />
              <span className="text-sm">{item.label}</span>
            </div>
            <Tag color={getCategoryColor(item.category)} className="m-0">
              {item.category}
            </Tag>
          </div>
        ),
      }));
    }
    return [];
  }, [inputValue, showSuggestions, getSearchSuggestions]);

  const handleInputChange = (value: string) => {
    setInputValue(value);
    onChange?.(value);
    if (!isDropdownOpen) {
      setIsDropdownOpen(true);
    }
  };

  const handleSearch = (keyword?: string) => {
    const searchKeyword = keyword ?? inputValue;
    if (searchKeyword.trim()) {
      addToSearchHistory(searchKeyword.trim());
      refreshSearchHistory();
    }
    onSearch?.(searchKeyword.trim());
    setIsDropdownOpen(false);
  };

  const handleClear = () => {
    setInputValue('');
    onChange?.('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  const handleSelect = (value: string) => {
    setInputValue(value);
    onChange?.(value);
    handleSearch(value);
  };

  const handleHotSearchClick = (keyword: string, e: React.MouseEvent) => {
    e.stopPropagation();
    handleSelect(keyword);
  };

  const handleHistoryClick = (keyword: string, e: React.MouseEvent) => {
    e.stopPropagation();
    handleSelect(keyword);
  };

  const handleRemoveHistory = (keyword: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromSearchHistory(keyword);
    refreshSearchHistory();
  };

  const handleClearHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearSearchHistory();
    refreshSearchHistory();
  };

  const handleCategoryClick = (cat: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSearch?.(`category:${cat}`);
    setIsDropdownOpen(false);
  };

  const handleAlphabetClick = (letter: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSearch?.(`initial:${letter}`);
    setIsDropdownOpen(false);
  };

  const getCategoryColor = (category: string) => {
    return FOOD_CATEGORY_META[category as FoodCategory]?.color || '#108ee9';
  };

  const dropdownContent = () => {
    if (inputValue.trim() && suggestions.length > 0) {
      return undefined;
    }

    const hasContent = (showHistory && searchHistory.length > 0) || showHot || showCategories;

    if (!hasContent) {
      return (
        <div className="py-8 text-center">
          <Empty description="输入关键词搜索" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      );
    }

    return (
      <div className="p-3">
        {showHot && (
          <div className="mb-4">
            <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
              <TrendingUp size={12} className="text-red-500" /> 热门搜索
            </div>
            <div className="flex flex-wrap gap-2">
              {hotSearches.map((keyword: string, index: number) => (
                <Tag
                  key={keyword}
                  color={index < 3 ? 'red' : 'default'}
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={(e) => handleHotSearchClick(keyword, e)}
                >
                  {index + 1}. {keyword}
                </Tag>
              ))}
            </div>
          </div>
        )}

        {showHistory && searchHistory.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-gray-500 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Clock size={12} /> 搜索历史
              </span>
              <Button
                type="text"
                size="small"
                className="text-gray-400 hover:text-red-500 h-auto p-0"
                onClick={handleClearHistory}
              >
                清空
              </Button>
            </div>
            <div className="space-y-1">
              {searchHistory.slice(0, 10).map((keyword: string) => (
                <div
                  key={keyword}
                  className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors group"
                  onClick={(e) => handleHistoryClick(keyword, e)}
                >
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-gray-400" />
                    <span className="text-sm">{keyword}</span>
                  </div>
                  <X
                    size={14}
                    className="text-gray-300 group-hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    onClick={(e) => handleRemoveHistory(keyword, e)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {showCategories && (
          <div className="pt-3 border-t border-gray-100">
            <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
              <ChevronDown size={12} /> 按分类浏览
              <span className="ml-auto text-gray-400">
                共 {getOfficialFoodCount() + getCustomFoodCount()} 条食材
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {FOOD_CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="flex flex-col items-center p-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  style={{ backgroundColor: getCategoryColor(cat) + '08' }}
                  onClick={(e) => handleCategoryClick(cat, e)}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center mb-1"
                    style={{ backgroundColor: getCategoryColor(cat) + '20' }}
                  >
                    <span style={{ color: getCategoryColor(cat) }}>
                      {FOOD_CATEGORY_META[cat]?.icon}
                    </span>
                  </div>
                  <span className="text-xs text-gray-700">{cat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showAlphabet && (
          <div className="pt-3 mt-3 border-t border-gray-100">
            <div className="text-xs text-gray-500 mb-2">按拼音首字母</div>
            <div className="flex flex-wrap gap-1">
              {ALPHABET_INDEX.map((letter) => (
                <Tag
                  key={letter}
                  className="cursor-pointer hover:bg-blue-50 transition-colors m-0"
                  onClick={(e) => handleAlphabetClick(letter, e)}
                >
                  {letter}
                </Tag>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`relative ${className}`}>
      <AutoComplete
        value={inputValue}
        onChange={handleInputChange}
        onSelect={handleSelect}
        options={suggestions}
        open={isDropdownOpen}
        onOpenChange={setIsDropdownOpen}
        dropdownRender={dropdownContent}
        listHeight={400}
        size={size}
        style={{ width: '100%' }}
      >
        <Input.Search
          ref={inputRef}
          size={size}
          placeholder={placeholder}
          onSearch={handleSearch}
          onFocus={() => setIsDropdownOpen(true)}
          allowClear
          onClear={handleClear}
          enterButton
          className="w-full"
          prefix={<Search size={18} className="text-gray-400" />}
        />
      </AutoComplete>
    </div>
  );
}

export default FoodSearch;

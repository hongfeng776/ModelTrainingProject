import { useState, useMemo, useCallback } from 'react';
import { Plus, Trash2, Database, Crown, Search, Edit3, ChefHat, X, Utensils, GripVertical, RotateCcw, AlertTriangle, PlusCircle, MinusCircle } from 'lucide-react';
import { Card, Select, Tag, Modal, Form, InputNumber, Input, Button, message, Table, Popconfirm, Statistic, Row, Col, Tooltip, Empty } from 'antd';
import { useAppStore } from '@/store';
import { FOOD_CATEGORIES, FOOD_CATEGORY_META, Food, FoodCategory, Meal, FOOD_UNITS, UnitConversion } from '@/types';
import { FoodImage, optimizeImageUrl } from '@/components/FoodImage';
import { quickFilterByInitial, fuzzySearchFoods } from '@/utils/search';

const { Option } = Select;

const EMOJI_OPTIONS = ['🌅', '☀️', '🌙', '🍎', '🥐', '🥗', '🍱', '🍲', '🥪', '☕', '🍵', '🥛', '🍰', '🍩', '🍪', '🥤', '🍜', '🍚', '🥘', '🍳'];

export default function FoodDatabase() {
  const { 
    foods, 
    addCustomFood, 
    updateCustomFood,
    deleteCustomFood, 
    getOfficialFoodCount, 
    getCustomFoodCount,
    officialFoods,
    customFoods,
    meals,
    addMeal,
    updateMeal,
    deleteMeal,
    reorderMeals,
    resetMealsToDefault,
    getMeals
  } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dataSource, setDataSource] = useState<'all' | 'official' | 'custom'>('all');
  const [initialFilter, setInitialFilter] = useState<string>('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingFood, setEditingFood] = useState<Food | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [mealAddModalVisible, setMealAddModalVisible] = useState(false);
  const [mealEditModalVisible, setMealEditModalVisible] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [mealForm] = Form.useForm();
  const [mealEditForm] = Form.useForm();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of FOOD_CATEGORIES) {
      counts[cat] = foods.filter(f => f.category === cat).length;
    }
    return counts;
  }, [foods]);

  const handleSearch = (keyword: string) => {
    if (keyword.startsWith('category:')) {
      const category = keyword.replace('category:', '');
      setSelectedCategory(category);
      setSearchQuery('');
      setInitialFilter('');
    } else if (keyword.startsWith('initial:')) {
      const initial = keyword.replace('initial:', '');
      setInitialFilter(initial);
      setSearchQuery('');
      setSelectedCategory('all');
    } else {
      setSearchQuery(keyword);
      setInitialFilter('');
    }
  };

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setInitialFilter('');
  }, []);

  const filteredFoods = useMemo(() => {
    let results: Food[] = foods;
    
    if (selectedCategory !== 'all') {
      results = results.filter((f) => f.category === selectedCategory);
    }
    
    if (dataSource === 'official') {
      results = results.filter((f) => f.isOfficial);
    } else if (dataSource === 'custom') {
      results = results.filter((f) => f.isCustom);
    }
    
    if (searchQuery.trim()) {
      results = fuzzySearchFoods(results, searchQuery);
    }
    
    if (initialFilter && initialFilter !== '#') {
      results = quickFilterByInitial(results, initialFilter);
    }
    
    return results;
  }, [foods, searchQuery, selectedCategory, dataSource, initialFilter]);

  const handleAddCustomFood = (values: any) => {
    const unitConversions: UnitConversion[] = [];
    const defaultUnit = values.defaultUnit || 'g';
    
    unitConversions.push({ unit: 'g', toGram: 1 });
    unitConversions.push({ unit: defaultUnit, toGram: 1 });
    
    if (values.defaultUnit !== 'g' && values.defaultUnit !== 'piece') {
      unitConversions.push({ unit: 'piece', toGram: 100 });
    }
    
    addCustomFood({
      name: values.name,
      category: values.category,
      calories: Number(values.calories),
      protein: Number(values.protein),
      fat: Number(values.fat),
      carbs: Number(values.carbs),
      servingSize: 100,
      unit: 'g',
      defaultUnit,
      unitConversions,
      minQuantity: Number(values.minQuantity) || 1,
      maxQuantity: Number(values.maxQuantity) || 1000,
      warningThreshold: Number(values.warningThreshold) || 500,
      baseWeightPerUnit: 1,
    });
    message.success('自定义食材添加成功');
    setAddModalVisible(false);
    form.resetFields();
  };

  const handleEditClick = (food: Food) => {
    setEditingFood(food);
    editForm.setFieldsValue({
      name: food.name,
      category: food.category,
      calories: food.calories,
      protein: food.protein,
      fat: food.fat,
      carbs: food.carbs,
      defaultUnit: food.defaultUnit || 'g',
      minQuantity: food.minQuantity || 1,
      maxQuantity: food.maxQuantity || 1000,
      warningThreshold: food.warningThreshold || 500,
    });
    setEditModalVisible(true);
  };

  const handleEditCustomFood = (values: any) => {
    if (!editingFood) return;
    
    const unitConversions: UnitConversion[] = [];
    const defaultUnit = values.defaultUnit || 'g';
    
    unitConversions.push({ unit: 'g', toGram: 1 });
    unitConversions.push({ unit: defaultUnit, toGram: 1 });
    
    updateCustomFood(editingFood.id, {
      name: values.name,
      category: values.category,
      calories: Number(values.calories),
      protein: Number(values.protein),
      fat: Number(values.fat),
      carbs: Number(values.carbs),
      defaultUnit,
      unitConversions,
      minQuantity: Number(values.minQuantity) || 1,
      maxQuantity: Number(values.maxQuantity) || 1000,
      warningThreshold: Number(values.warningThreshold) || 500,
    });
    message.success('食材信息已更新');
    setEditModalVisible(false);
    setEditingFood(null);
    editForm.resetFields();
  };

  const handleDeleteCustomFood = (foodId: string) => {
    deleteCustomFood(foodId);
    message.success('自定义食材已删除');
  };

  const sortedMeals = useMemo(() => {
    return getMeals();
  }, [meals, getMeals]);

  const handleAddMeal = (values: any) => {
    addMeal({
      value: values.value,
      label: values.label,
      icon: values.icon,
      reminderTime: values.reminderTime,
      description: values.description,
    });
    message.success('餐次添加成功');
    setMealAddModalVisible(false);
    mealForm.resetFields();
  };

  const handleEditMealClick = (meal: Meal) => {
    setEditingMeal(meal);
    mealEditForm.setFieldsValue({
      label: meal.label,
      icon: meal.icon,
      reminderTime: meal.reminderTime,
      description: meal.description,
    });
    setMealEditModalVisible(true);
  };

  const handleEditMeal = (values: any) => {
    if (!editingMeal) return;
    updateMeal(editingMeal.id, {
      label: values.label,
      icon: values.icon,
      reminderTime: values.reminderTime,
      description: values.description,
    });
    message.success('餐次信息已更新');
    setMealEditModalVisible(false);
    setEditingMeal(null);
    mealEditForm.resetFields();
  };

  const handleDeleteMeal = (mealId: string) => {
    const success = deleteMeal(mealId);
    if (success) {
      message.success('餐次已删除');
    } else {
      message.error('默认餐次无法删除');
    }
  };

  const handleResetMeals = () => {
    resetMealsToDefault();
    message.success('已恢复默认餐次');
  };

  const getCategoryColor = (category: string) => {
    return FOOD_CATEGORY_META[category as FoodCategory]?.color || '#108ee9';
  };

  const columns = [
    {
      title: '食物名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Food) => (
        <div className="flex items-center gap-3">
          <FoodImage
            src={optimizeImageUrl(record.image || '', 'small')}
            alt={text}
            category={record.category}
            size="md"
          />
          <div>
            <div className="font-medium text-gray-800 flex items-center gap-2">
              {text}
              {record.isOfficial && (
                <Tag color="gold" icon={<Crown size={12} />}>官方</Tag>
              )}
              {record.isCustom && <Tag color="purple">自定义</Tag>}
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <Tag 
                color={getCategoryColor(record.category)} 
                style={{ margin: 0 }}
              >
                {record.category}
              </Tag>
              {record.pinyin && (
                <span className="text-xs text-gray-400">{record.pinyin}</span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '热量',
      dataIndex: 'calories',
      key: 'calories',
      render: (val: number) => <span className="font-semibold text-orange-600">{val} kcal</span>,
      sorter: (a: Food, b: Food) => a.calories - b.calories,
    },
    {
      title: '蛋白质 (g)',
      dataIndex: 'protein',
      key: 'protein',
      sorter: (a: Food, b: Food) => a.protein - b.protein,
    },
    {
      title: '脂肪 (g)',
      dataIndex: 'fat',
      key: 'fat',
      sorter: (a: Food, b: Food) => a.fat - b.fat,
    },
    {
      title: '碳水 (g)',
      dataIndex: 'carbs',
      key: 'carbs',
      sorter: (a: Food, b: Food) => a.carbs - b.carbs,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Food) => (
        <div className="flex gap-2">
          {record.isCustom && (
            <>
              <Tooltip title="编辑">
                <Button 
                  type="text" 
                  size="small" 
                  icon={<Edit3 size={14} className="text-blue-500" />}
                  onClick={() => handleEditClick(record)}
                />
              </Tooltip>
              <Popconfirm
                title="确定删除这个自定义食材吗？"
                onConfirm={() => handleDeleteCustomFood(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Tooltip title="删除">
                  <Button 
                    type="text" 
                    danger 
                    size="small" 
                    icon={<Trash2 size={14} />}
                  />
                </Tooltip>
              </Popconfirm>
            </>
          )}
        </div>
      ),
    },
  ];

  const customColumns = [
    {
      title: '食材名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Food) => (
        <div className="flex items-center gap-3">
          <FoodImage
            src={optimizeImageUrl(record.image || '', 'small')}
            alt={text}
            category={record.category}
            size="md"
          />
          <div>
            <div className="font-medium text-gray-800">{text}</div>
            <Tag 
              color={getCategoryColor(record.category)} 
              style={{ margin: 0 }}
              className="mt-1"
            >
              {record.category}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: '热量',
      dataIndex: 'calories',
      key: 'calories',
      render: (val: number) => <span className="font-semibold text-orange-600">{val} kcal</span>,
      sorter: (a: Food, b: Food) => a.calories - b.calories,
    },
    {
      title: '蛋白质',
      dataIndex: 'protein',
      key: 'protein',
      render: (val: number) => <span>{val} g</span>,
      sorter: (a: Food, b: Food) => a.protein - b.protein,
    },
    {
      title: '脂肪',
      dataIndex: 'fat',
      key: 'fat',
      render: (val: number) => <span>{val} g</span>,
      sorter: (a: Food, b: Food) => a.fat - b.fat,
    },
    {
      title: '碳水',
      dataIndex: 'carbs',
      key: 'carbs',
      render: (val: number) => <span>{val} g</span>,
      sorter: (a: Food, b: Food) => a.carbs - b.carbs,
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_: any, record: Food) => (
        <div className="flex gap-1">
          <Button 
            type="text" 
            size="small" 
            icon={<Edit3 size={14} className="text-blue-500" />}
            onClick={() => handleEditClick(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除这个自定义食材吗？"
            onConfirm={() => handleDeleteCustomFood(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              type="text" 
              danger 
              size="small" 
              icon={<Trash2 size={14} />}
            >
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Database size={28} className="text-emerald-600" />
            食物数据库
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            内置万级标准化食材数据，支持自定义添加
          </p>
        </div>
        <Button
          type="primary"
          icon={<Plus size={18} />}
          onClick={() => setAddModalVisible(true)}
          className="bg-emerald-500 hover:bg-emerald-600"
          size="large"
        >
          新增自定义食材
        </Button>
      </div>

      <Row gutter={16} className="mb-2">
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-emerald-50 to-teal-50">
            <Statistic
              title="总食材数"
              value={getOfficialFoodCount() + getCustomFoodCount()}
              suffix="条"
              valueStyle={{ color: '#059669' }}
              prefix={<Database size={20} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-amber-50 to-yellow-50">
            <Statistic
              title="官方食材"
              value={getOfficialFoodCount()}
              suffix="条"
              valueStyle={{ color: '#d97706' }}
              prefix={<Crown size={20} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-50 to-indigo-50">
            <Statistic
              title="自定义食材"
              value={getCustomFoodCount()}
              suffix="条"
              valueStyle={{ color: '#7c3aed' }}
              prefix={<ChefHat size={20} />}
            />
          </Card>
        </Col>
      </Row>

      <Card
        className="border-0 shadow-md"
        title={
          <div className="flex items-center gap-2">
            <Utensils size={20} className="text-orange-500" />
            <span>餐次管理</span>
            <Tag color="orange">{sortedMeals.length}</Tag>
          </div>
        }
        extra={
          <div className="flex gap-2">
            <Tooltip title="恢复默认">
              <Button
                type="text"
                icon={<RotateCcw size={14} />}
                onClick={handleResetMeals}
                size="small"
              >
                重置
              </Button>
            </Tooltip>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => setMealAddModalVisible(true)}
              className="bg-orange-500 hover:bg-orange-600"
              size="small"
            >
              新增餐次
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {sortedMeals.map((meal) => (
            <div
              key={meal.id}
              className={`relative p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                meal.isDefault
                  ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200'
                  : 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-200'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-3xl">{meal.icon}</span>
                <div className="flex gap-1">
                  {meal.isDefault ? (
                    <Tooltip title="默认餐次可编辑但不可删除">
                      <Tag color="gold" style={{ margin: 0 }}>
                        默认
                      </Tag>
                    </Tooltip>
                  ) : (
                    <Tooltip title="自定义餐次">
                      <Tag color="orange" style={{ margin: 0 }}>
                        自定义
                      </Tag>
                    </Tooltip>
                  )}
                </div>
              </div>
              <div className="font-semibold text-gray-800 text-lg mb-1">
                {meal.label}
              </div>
              {meal.reminderTime && (
                <div className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <span>⏰</span>
                  {meal.reminderTime}
                </div>
              )}
              {meal.description && (
                <div className="text-xs text-gray-400 mb-3">
                  {meal.description}
                </div>
              )}
              <div className="flex gap-2 pt-2 border-t border-gray-200">
                <Button
                  type="text"
                  size="small"
                  icon={<Edit3 size={14} className="text-blue-500" />}
                  onClick={() => handleEditMealClick(meal)}
                  className="flex-1"
                >
                  编辑
                </Button>
                <Popconfirm
                  title={meal.isDefault ? "默认餐次无法删除" : "确定删除这个餐次吗？"}
                  onConfirm={() => handleDeleteMeal(meal.id)}
                  okText="确定"
                  cancelText="取消"
                  disabled={meal.isDefault}
                >
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<Trash2 size={14} />}
                    className="flex-1"
                    disabled={meal.isDefault}
                  >
                    删除
                  </Button>
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card 
        className="border-0 shadow-md" 
        title={
          <div className="flex items-center gap-2">
            <ChefHat size={20} className="text-purple-500" />
            <span>我的自定义食材</span>
            <Tag color="purple">{customFoods.length}</Tag>
          </div>
        }
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setAddModalVisible(true)}
            className="bg-purple-500 hover:bg-purple-600"
            size="small"
          >
            新增
          </Button>
        }
      >
        {customFoods.length > 0 ? (
          <Table
            dataSource={customFoods}
            columns={customColumns}
            rowKey="id"
            pagination={customFoods.length > 5 ? { pageSize: 5 } : false}
            size="small"
          />
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChefHat size={32} className="text-purple-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">还没有自定义食材</h3>
            <p className="text-gray-500 mb-4 max-w-sm mx-auto">
              添加您常吃的自制菜品或特殊食材，只需填写名称、分类和四项核心营养数据即可快速录入。
            </p>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => setAddModalVisible(true)}
              className="bg-purple-500 hover:bg-purple-600"
            >
              添加第一个自定义食材
            </Button>
          </div>
        )}
      </Card>

      <Card className="border-0 shadow-md">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input.Search
              value={searchQuery}
              onChange={handleInputChange}
              onSearch={handleSearch}
              placeholder="搜索食物名称、拼音或首字母（如dm找大米）..."
              allowClear
              enterButton
              size="large"
              className="w-full"
              prefix={<Search size={18} className="text-gray-400" />}
            />
          </div>
          <Select
            size="large"
            value={selectedCategory}
            onChange={setSelectedCategory}
            className="w-full md:w-40"
          >
            <Option value="all">全部分类</Option>
            {FOOD_CATEGORIES.map((cat) => (
              <Option key={cat} value={cat}>
                {cat} ({categoryCounts[cat]})
              </Option>
            ))}
          </Select>
          <Select
            size="large"
            value={dataSource}
            onChange={setDataSource}
            className="w-full md:w-40"
          >
            <Option value="all">全部来源</Option>
            <Option value="official">官方食材</Option>
            <Option value="custom">自定义</Option>
          </Select>
        </div>

        <div className="mb-6">
          <div className="text-xs text-gray-500 mb-2">分类筛选</div>
          <div className="flex flex-wrap gap-2">
            <Tag.CheckableTag
              checked={selectedCategory === 'all'}
              onChange={() => {
                setSelectedCategory('all');
                setInitialFilter('');
              }}
              className="px-4 py-1.5 cursor-pointer"
            >
              全部 ({foods.length})
            </Tag.CheckableTag>
            {FOOD_CATEGORIES.map((cat) => (
              <Tag.CheckableTag
                key={cat}
                checked={selectedCategory === cat}
                onChange={() => {
                  setSelectedCategory(cat);
                  setInitialFilter('');
                }}
                className="px-4 py-1.5 cursor-pointer"
                style={{
                  backgroundColor: selectedCategory === cat ? getCategoryColor(cat) + '20' : undefined,
                  borderColor: getCategoryColor(cat),
                  color: selectedCategory === cat ? getCategoryColor(cat) : undefined,
                }}
              >
                <span className="flex items-center gap-1">
                  <span style={{ color: getCategoryColor(cat) }}>
                    {FOOD_CATEGORY_META[cat]?.icon}
                  </span>
                  {cat}
                  <span className="text-gray-400">({categoryCounts[cat]})</span>
                </span>
              </Tag.CheckableTag>
            ))}
          </div>
        </div>

        {initialFilter && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="text-sm text-blue-700 flex items-center justify-between">
              <span>按拼音首字母筛选: <strong>{initialFilter}</strong></span>
              <Button 
                type="text" 
                size="small" 
                onClick={() => setInitialFilter('')}
                className="text-blue-600 h-auto p-0"
              >
                清除筛选
              </Button>
            </div>
          </div>
        )}

        <div className="text-sm text-gray-500 mb-4">
          显示 {filteredFoods.length} 条结果
          {searchQuery && ` (搜索: "${searchQuery}")`}
          {selectedCategory !== 'all' && ` (分类: ${selectedCategory})`}
          {dataSource !== 'all' && ` (来源: ${dataSource === 'official' ? '官方食材' : '自定义'})`}
        </div>

        <Table
          dataSource={filteredFoods}
          columns={columns}
          rowKey="id"
          pagination={{ 
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          className="mt-4"
        />
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <ChefHat size={20} className="text-purple-500" />
            <span>新增自定义食材</span>
          </div>
        }
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={520}
      >
        <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-100">
          <p className="text-sm text-purple-700">
            填写食材名称与分类，录入营养数据，并设置单位换算规则，方便记录时选择合适的计量单位。
          </p>
        </div>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddCustomFood}
          className="mt-4"
          initialValues={{ 
            servingSize: 100, 
            unit: 'g',
            defaultUnit: 'g',
            minQuantity: 1,
            maxQuantity: 1000,
            warningThreshold: 500,
          }}
        >
          <Form.Item
            name="name"
            label="食材名称"
            rules={[{ required: true, message: '请输入食材名称' }]}
          >
            <Input size="large" placeholder="例如：自制三明治" />
          </Form.Item>
          <Form.Item
            name="category"
            label="食材分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select size="large" placeholder="选择分类">
              {FOOD_CATEGORIES.map((cat) => (
                <Option key={cat} value={cat}>
                  <span className="flex items-center gap-2">
                    <span style={{ color: getCategoryColor(cat) }}>
                      {FOOD_CATEGORY_META[cat]?.icon}
                    </span>
                    {cat}
                  </span>
                </Option>
              ))}
            </Select>
          </Form.Item>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 mb-4">
            <div className="text-sm font-medium text-orange-800 mb-3">
              每100g营养成分
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="calories"
                label="热量 (kcal)"
                rules={[{ required: true, message: '请输入热量' }]}
                className="mb-0"
              >
                <InputNumber 
                  size="large" 
                  min={0} 
                  step={1}
                  className="w-full" 
                  placeholder="如 250"
                />
              </Form.Item>
              <Form.Item
                name="protein"
                label="蛋白质 (g)"
                rules={[{ required: true, message: '请输入蛋白质' }]}
                className="mb-0"
              >
                <InputNumber 
                  size="large" 
                  min={0} 
                  step={0.1}
                  className="w-full" 
                  placeholder="如 15.2"
                />
              </Form.Item>
              <Form.Item
                name="fat"
                label="脂肪 (g)"
                rules={[{ required: true, message: '请输入脂肪' }]}
                className="mb-0"
              >
                <InputNumber 
                  size="large" 
                  min={0} 
                  step={0.1}
                  className="w-full" 
                  placeholder="如 8.5"
                />
              </Form.Item>
              <Form.Item
                name="carbs"
                label="碳水 (g)"
                rules={[{ required: true, message: '请输入碳水' }]}
                className="mb-0"
              >
                <InputNumber 
                  size="large" 
                  min={0} 
                  step={0.1}
                  className="w-full" 
                  placeholder="如 30.0"
                />
              </Form.Item>
            </div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 mb-4">
            <div className="text-sm font-medium text-blue-800 mb-3 flex items-center gap-2">
              <AlertTriangle size={14} />
              单位换算设置
            </div>
            <Form.Item
              name="defaultUnit"
              label="默认单位"
              rules={[{ required: true, message: '请选择默认单位' }]}
              className="mb-4"
            >
              <Select size="large" placeholder="选择默认单位">
                {FOOD_UNITS.map((unit) => (
                  <Option key={unit.value} value={unit.value}>
                    {unit.label} ({unit.allowsDecimal ? '支持小数' : '仅整数'})
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                name="minQuantity"
                label="最小分量"
                rules={[{ required: true, message: '请输入' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="maxQuantity"
                label="最大分量"
                rules={[{ required: true, message: '请输入' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="warningThreshold"
                label="警告阈值"
                className="mb-0"
              >
                <InputNumber size="large" min={0} className="w-full" />
              </Form.Item>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              超过警告阈值时将提示用户注意控制分量
            </div>
          </div>
          <Form.Item className="mt-4 mb-0">
            <Button 
              type="primary" 
              htmlType="submit" 
              size="large" 
              className="w-full bg-purple-500 hover:bg-purple-600"
              icon={<Plus size={18} />}
            >
              添加自定义食材
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Edit3 size={20} className="text-blue-500" />
            <span>编辑自定义食材</span>
          </div>
        }
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setEditingFood(null);
          editForm.resetFields();
        }}
        footer={null}
        width={520}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditCustomFood}
          className="mt-4"
        >
          <Form.Item
            name="name"
            label="食材名称"
            rules={[{ required: true, message: '请输入食材名称' }]}
          >
            <Input size="large" />
          </Form.Item>
          <Form.Item
            name="category"
            label="食材分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select size="large">
              {FOOD_CATEGORIES.map((cat) => (
                <Option key={cat} value={cat}>
                  <span className="flex items-center gap-2">
                    <span style={{ color: getCategoryColor(cat) }}>
                      {FOOD_CATEGORY_META[cat]?.icon}
                    </span>
                    {cat}
                  </span>
                </Option>
              ))}
            </Select>
          </Form.Item>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 mb-4">
            <div className="text-sm font-medium text-orange-800 mb-3">
              每100g营养成分
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="calories"
                label="热量 (kcal)"
                rules={[{ required: true, message: '请输入热量' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={0} step={1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="protein"
                label="蛋白质 (g)"
                rules={[{ required: true, message: '请输入蛋白质' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={0} step={0.1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="fat"
                label="脂肪 (g)"
                rules={[{ required: true, message: '请输入脂肪' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={0} step={0.1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="carbs"
                label="碳水 (g)"
                rules={[{ required: true, message: '请输入碳水' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={0} step={0.1} className="w-full" />
              </Form.Item>
            </div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 mb-4">
            <div className="text-sm font-medium text-blue-800 mb-3 flex items-center gap-2">
              <AlertTriangle size={14} />
              单位换算设置
            </div>
            <Form.Item
              name="defaultUnit"
              label="默认单位"
              rules={[{ required: true, message: '请选择默认单位' }]}
              className="mb-4"
            >
              <Select size="large" placeholder="选择默认单位">
                {FOOD_UNITS.map((unit) => (
                  <Option key={unit.value} value={unit.value}>
                    {unit.label} ({unit.allowsDecimal ? '支持小数' : '仅整数'})
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                name="minQuantity"
                label="最小分量"
                rules={[{ required: true, message: '请输入' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="maxQuantity"
                label="最大分量"
                rules={[{ required: true, message: '请输入' }]}
                className="mb-0"
              >
                <InputNumber size="large" min={1} className="w-full" />
              </Form.Item>
              <Form.Item
                name="warningThreshold"
                label="警告阈值"
                className="mb-0"
              >
                <InputNumber size="large" min={0} className="w-full" />
              </Form.Item>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              超过警告阈值时将提示用户注意控制分量
            </div>
          </div>
          <Form.Item className="mt-4 mb-0">
            <Button 
              type="primary" 
              htmlType="submit" 
              size="large" 
              className="w-full bg-blue-500 hover:bg-blue-600"
              icon={<Edit3 size={18} />}
            >
              保存修改
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Utensils size={20} className="text-orange-500" />
            <span>新增自定义餐次</span>
          </div>
        }
        open={mealAddModalVisible}
        onCancel={() => {
          setMealAddModalVisible(false);
          mealForm.resetFields();
        }}
        footer={null}
        width={520}
      >
        <div className="mb-4 p-3 bg-orange-50 rounded-lg border border-orange-100">
          <p className="text-sm text-orange-700">
            添加自定义餐次，用于更精细地管理您的饮食记录。默认餐次（早餐、午餐、晚餐、加餐）无法删除但可编辑。
          </p>
        </div>
        <Form
          form={mealForm}
          layout="vertical"
          onFinish={handleAddMeal}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="label"
              label="餐次名称"
              rules={[{ required: true, message: '请输入餐次名称' }]}
              className="mb-0"
            >
              <Input size="large" placeholder="例如：夜宵" />
            </Form.Item>
            <Form.Item
              name="value"
              label="标识值"
              rules={[
                { required: true, message: '请输入标识值' },
                { pattern: /^[a-z0-9_]+$/, message: '只能包含小写字母、数字和下划线' }
              ]}
              className="mb-0"
            >
              <Input size="large" placeholder="例如：midnight_snack" />
            </Form.Item>
          </div>
          <Form.Item
            name="icon"
            label="选择图标"
            rules={[{ required: true, message: '请选择图标' }]}
            className="mt-4"
          >
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((emoji) => (
                <Form.Item name="icon" valuePropName="checked" noStyle key={emoji}>
                  <Button
                    type="text"
                    size="large"
                    className={`text-2xl w-12 h-12 flex items-center justify-center border-2 rounded-lg ${
                      mealForm.getFieldValue('icon') === emoji
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-transparent hover:border-gray-200'
                    }`}
                    onClick={() => mealForm.setFieldsValue({ icon: emoji })}
                  >
                    {emoji}
                  </Button>
                </Form.Item>
              ))}
            </div>
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="reminderTime"
              label="提醒时间"
              className="mb-0"
            >
              <Input size="large" placeholder="例如：22:00" />
            </Form.Item>
            <Form.Item
              name="description"
              label="描述"
              className="mb-0"
            >
              <Input size="large" placeholder="例如：睡前小食" />
            </Form.Item>
          </div>
          <Form.Item className="mt-4 mb-0">
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="w-full bg-orange-500 hover:bg-orange-600"
              icon={<Plus size={18} />}
            >
              添加餐次
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Edit3 size={20} className="text-blue-500" />
            <span>编辑餐次</span>
          </div>
        }
        open={mealEditModalVisible}
        onCancel={() => {
          setMealEditModalVisible(false);
          setEditingMeal(null);
          mealEditForm.resetFields();
        }}
        footer={null}
        width={520}
      >
        <Form
          form={mealEditForm}
          layout="vertical"
          onFinish={handleEditMeal}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="label"
              label="餐次名称"
              rules={[{ required: true, message: '请输入餐次名称' }]}
              className="mb-0"
            >
              <Input size="large" placeholder="例如：夜宵" />
            </Form.Item>
            <div className="mb-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">标识值</label>
              <Input
                size="large"
                value={editingMeal?.value}
                disabled
                className="bg-gray-50"
              />
            </div>
          </div>
          <Form.Item
            name="icon"
            label="选择图标"
            rules={[{ required: true, message: '请选择图标' }]}
            className="mt-4"
          >
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((emoji) => (
                <Form.Item name="icon" valuePropName="checked" noStyle key={emoji}>
                  <Button
                    type="text"
                    size="large"
                    className={`text-2xl w-12 h-12 flex items-center justify-center border-2 rounded-lg ${
                      mealEditForm.getFieldValue('icon') === emoji
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-transparent hover:border-gray-200'
                    }`}
                    onClick={() => mealEditForm.setFieldsValue({ icon: emoji })}
                  >
                    {emoji}
                  </Button>
                </Form.Item>
              ))}
            </div>
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="reminderTime"
              label="提醒时间"
              className="mb-0"
            >
              <Input size="large" placeholder="例如：22:00" />
            </Form.Item>
            <Form.Item
              name="description"
              label="描述"
              className="mb-0"
            >
              <Input size="large" placeholder="例如：睡前小食" />
            </Form.Item>
          </div>
          {editingMeal?.isDefault && (
            <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
              <p className="text-sm text-amber-700">
                ⚠️ 这是一个默认餐次，您可以编辑其名称、图标等信息，但无法删除。
              </p>
            </div>
          )}
          <Form.Item className="mt-4 mb-0">
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="w-full bg-blue-500 hover:bg-blue-600"
              icon={<Edit3 size={18} />}
            >
              保存修改
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

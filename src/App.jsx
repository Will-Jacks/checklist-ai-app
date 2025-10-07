import React, { useState, useEffect, useRef } from 'react';
import "./App.css";

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);

const initialData = [
  { id: 1, name: '🏡 Casa', tasks: [{ id: 101, text: 'Limpar o quarto', completed: true }, { id: 102, text: 'Comprar pão e leite', completed: false }, { id: 103, text: 'Pagar conta de luz', completed: false }] },
  { id: 2, name: '💼 Trabalho', tasks: [{ id: 201, text: 'Finalizar relatório mensal', completed: false }, { id: 202, text: 'Responder e-mails importantes', completed: false }, { id: 203, text: 'Agendar reunião de equipe', completed: true }] },
  { id: 3, name: '🎓 Estudos', tasks: [{ id: 301, text: 'Ler capítulo 5 do livro de React', completed: true }, { id: 302, text: 'Fazer projeto prático', completed: false }] },
];




export default function App() {
  const [categories, setCategories] = useState(() => {
    try {
      const savedData = localStorage.getItem('task-checklist-data');
      return savedData ? JSON.parse(savedData) : initialData;
    } catch (error) {
      console.error("Could not parse localStorage data:", error);
      return initialData;
    }
  });

  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id || null);
  const [newCategory, setNewCategory] = useState('');
  const [newTask, setNewTask] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    localStorage.setItem('task-checklist-data', JSON.stringify(categories));
  }, [categories]);

  const activeCategory = categories.find(cat => cat.id === activeCategoryId);
  const editInputRef = useRef(null);

  useEffect(() => {
    if ((editingCategoryId || editingTaskId) && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingCategoryId, editingTaskId]);

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (newCategory.trim() === '') return;
    const newCategoryObj = { id: Date.now(), name: newCategory, tasks: [] };
    setCategories([...categories, newCategoryObj]);
    setActiveCategoryId(newCategoryObj.id);
    setNewCategory('');
  };

  const handleDeleteCategory = (categoryId) => {
    if (window.confirm('Tem certeza que deseja excluir esta categoria e todas as suas tarefas?')) {
      const updatedCategories = categories.filter(cat => cat.id !== categoryId);
      setCategories(updatedCategories);
      if (activeCategoryId === categoryId) {
        setActiveCategoryId(updatedCategories[0]?.id || null);
      }
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTask.trim() === '' || !activeCategoryId) return;

    const newTaskObj = { id: Date.now(), text: newTask, completed: false, isNew: true };

    const updatedCategories = categories.map(cat => {
      if (cat.id === activeCategoryId) {
        return { ...cat, tasks: [...cat.tasks, newTaskObj] };
      }
      return cat;
    });
    setCategories(updatedCategories);
    setNewTask('');

    setTimeout(() => {
      const finalCategories = updatedCategories.map(cat => ({
        ...cat,
        tasks: cat.tasks.map(t => ({ ...t, isNew: false }))
      }));
      setCategories(finalCategories);
    }, 10);
  };

  const handleToggleTask = (taskId) => {
    const updatedCategories = categories.map(cat => {
      if (cat.id === activeCategoryId) {
        const updatedTasks = cat.tasks.map(task =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        return { ...cat, tasks: updatedTasks };
      }
      return cat;
    });
    setCategories(updatedCategories);
  };

  const handleDeleteTask = (taskId) => {
    let categoriesWithExitAnimation = categories.map(cat => {
      if (cat.id === activeCategoryId) {
        return { ...cat, tasks: cat.tasks.map(t => t.id === taskId ? { ...t, isExiting: true } : t) };
      }
      return cat;
    });
    setCategories(categoriesWithExitAnimation);

    setTimeout(() => {
      const updatedCategories = categories.map(cat => {
        if (cat.id === activeCategoryId) {
          const updatedTasks = cat.tasks.filter(task => task.id !== taskId);
          return { ...cat, tasks: updatedTasks };
        }
        return cat;
      });
      setCategories(updatedCategories);
    }, 400); // Duração da animação
  };

  const handleEdit = (type, id, currentText) => {
    if (type === 'category') {
      setEditingCategoryId(id);
    } else {
      setEditingTaskId(id);
    }
    setEditingText(currentText);
  };

  const handleSaveEdit = () => {
    if (editingText.trim() === '') return;

    if (editingCategoryId) {
      setCategories(categories.map(cat =>
        cat.id === editingCategoryId ? { ...cat, name: editingText } : cat
      ));
    } else if (editingTaskId) {
      setCategories(categories.map(cat =>
        cat.id === activeCategoryId ?
          {
            ...cat, tasks: cat.tasks.map(task =>
              task.id === editingTaskId ? { ...task, text: editingText } : task
            )
          } : cat
      ));
    }
    setEditingCategoryId(null);
    setEditingTaskId(null);
    setEditingText("");
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditingCategoryId(null);
      setEditingTaskId(null);
      setEditingText("");
    }
  }

  const completedTasksCount = activeCategory?.tasks.filter(t => t.completed).length || 0;
  const totalTasksCount = activeCategory?.tasks.length || 0;
  const progressPercentage = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  return (
    <>
      <div className="app-container">
        <main className="checklist-card">
          <header className="card-header">
            <h1>Meu Checklist de Tarefas</h1>
            <p>Organize seu dia, uma tarefa de cada vez.</p>
          </header>

          <div className="card-body">
            <aside className="sidebar">
              <h2>Categorias</h2>
              <nav className="category-nav">
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => setActiveCategoryId(cat.id)} className={`category-button ${activeCategoryId === cat.id ? 'active' : ''}`}>
                    {editingCategoryId === cat.id ? (
                      <input
                        type="text"
                        ref={editInputRef}
                        className="edit-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={handleSaveEdit}
                        onKeyDown={handleEditKeyDown}
                      />
                    ) : (
                      <span onDoubleClick={() => handleEdit('category', cat.id, cat.name)}>{cat.name}</span>
                    )}
                    <span onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id); }} className="delete-category-icon">
                      <TrashIcon />
                    </span>
                  </button>
                ))}
              </nav>
              <form onSubmit={handleAddCategory} className="add-category-form">
                <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Nova categoria..." />
                <button type="submit" className="add-category-button"> <PlusIcon /> Adicionar Categoria </button>
              </form>
            </aside>

            <section className="task-section">
              {activeCategory ? (
                <>
                  <div className="task-header">
                    <h2>{activeCategory.name}</h2>
                    <p>{completedTasksCount} de {totalTasksCount} tarefas completas.</p>
                    <div className="progress-bar-container">
                      <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
                    </div>
                  </div>

                  <div className="task-list-container">
                    <ul className="task-list">
                      {activeCategory.tasks.map(task => (
                        <li key={task.id} className={`task-item ${task.isNew ? 'entering' : ''} ${task.isExiting ? 'exiting' : ''}`}>
                          <input type="checkbox" checked={task.completed} onChange={() => handleToggleTask(task.id)} />
                          {editingTaskId === task.id ? (
                            <input
                              type="text"
                              ref={editInputRef}
                              className="edit-input"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onBlur={handleSaveEdit}
                              onKeyDown={handleEditKeyDown}
                            />
                          ) : (
                            <span onDoubleClick={() => handleEdit('task', task.id, task.text)} className={`task-text ${task.completed ? 'completed' : ''}`}>
                              {task.text}
                            </span>
                          )}
                          <button onClick={() => handleDeleteTask(task.id)} className="delete-task-button">
                            <TrashIcon />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <form onSubmit={handleAddTask} className="add-task-form">
                    <input type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Adicionar nova tarefa..." />
                    <button type="submit" className="add-task-button">Adicionar</button>
                  </form>
                </>
              ) : (
                <div className="welcome-message">
                  <div>
                    <h2>Bem-vindo(a)!</h2>
                    <p>Crie uma categoria para começar a adicionar suas tarefas.</p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </>
  );
}


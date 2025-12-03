  addComplaint: (data) => set((state) => ({
    complaints: [{ 
      id: `CMP-${Date.now()}`, 
      status: 'open', 
      date: new Date().toISOString(),
      ...data 
    }, ...state.complaints]
  }))
}));

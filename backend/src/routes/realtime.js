module.exports = function(io){
    io.on('connection', (socket)=>{
      console.log('socket connected', socket.id);
      socket.on('join-project', (projectId) => {
        socket.join(`project:${projectId}`);
      });
      socket.on('project-edit', (payload) => {
        // payload: { projectId, change }
        socket.to(`project:${payload.projectId}`).emit('project-update', payload);
      });
      socket.on('disconnect', ()=>console.log('socket disconnected', socket.id));
    });
  };
  
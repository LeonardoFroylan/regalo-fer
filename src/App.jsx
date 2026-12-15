import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Camera, Image as ImageIcon, Loader2, Plus, Sparkles, Trash2, Clock, Calendar, Gift, ArrowLeftRight, Mail, MailOpen, X, CheckCircle2, Circle, CalendarPlus, ArrowLeft, Users, DollarSign, Crown, Flower2, AlertTriangle } from 'lucide-react';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase';

// --- CONFIGURACIÓN DE CLOUDINARY ---
const CLOUDINARY_CLOUD_NAME = 'w4aol92s'; 
const CLOUDINARY_UPLOAD_PRESET = 'regalo_fer'; 

const FadeInSection = ({ children, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6, delay }} className="w-full">
    {children}
  </motion.div>
);

const App = () => {
  // --- NAVEGACIÓN ENTRE PANTALLAS ---
  const [vistaActual, setVistaActual] = useState('inicio');

  const [timeTogether, setTimeTogether] = useState({ years: 0, months: 0, days: 0 });
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  
  // --- ESTADOS: RULETA Y PROGRAMACIÓN DE CITAS ---
  const [opcionesRuleta, setOpcionesRuleta] = useState([]);
  const [nuevaOpcion, setNuevaOpcion] = useState('');
  const [ruletaGirando, setRuletaGirando] = useState(false);
  const [citaElegida, setCitaElegida] = useState('');
  const [fechaProgramada, setFechaProgramada] = useState('');
  const [guardandoCita, setGuardandoCita] = useState(false);
  const [gradosRuleta, setGradosRuleta] = useState(0);
  
  // --- ESTADOS: WISHLISTS ---
  const [wishlistLeo, setWishlistLeo] = useState([]);
  const [nuevoDeseoLeo, setNuevoDeseoLeo] = useState('');
  const [wishlistMaria, setWishlistMaria] = useState([]);
  const [nuevoDeseoMaria, setNuevoDeseoMaria] = useState('');

  // --- ESTADOS: CARTAS DE AMOR ---
  const [cartas, setCartas] = useState([]);
  const [nuevaCarta, setNuevaCarta] = useState('');
  const [remitenteEsLeo, setRemitenteEsLeo] = useState(true); 
  const [cartaAbierta, setCartaAbierta] = useState(null); 

  // --- ESTADOS: ÁLBUM, HISTORIAL Y CONTADOR ---
  const [fotosAlbum, setFotosAlbum] = useState([]);
  const [historialCitas, setHistorialCitas] = useState([]);
  const [contadorAmor, setContadorAmor] = useState(0);
  const [subiendo, setSubiendo] = useState(false);
  const fileInputRef = useRef(null);

  // --- ESTADOS: ORGANIZADOR DE BODA ---
  const [mesasBoda, setMesasBoda] = useState([]);
  const [mesaSeleccionadaId, setMesaSeleccionadaId] = useState(null);
  const [nuevoInvitado, setNuevoInvitado] = useState('');
  const [confirmacionBoda, setConfirmacionBoda] = useState(null);
  
  const [ideasBoda, setIdeasBoda] = useState([]);
  const [nuevaIdeaCategoria, setNuevaIdeaCategoria] = useState('Flores y Decoración');
  const [nuevaIdeaTexto, setNuevaIdeaTexto] = useState('');
  const [nuevaIdeaCosto, setNuevaIdeaCosto] = useState('');

  useEffect(() => {
    const startDate = new Date('2023-01-07T00:00:00');
    const updateCounter = () => {
      const diff = new Date() - startDate;
      const dateDiff = new Date(diff);
      setTimeTogether({
        years: dateDiff.getUTCFullYear() - 1970,
        months: dateDiff.getUTCMonth(),
        days: dateDiff.getUTCDate() - 1
      });
    };
    updateCounter();
    const interval = setInterval(updateCounter, 86400000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unsubAlbum = onSnapshot(query(collection(db, 'album_citas'), orderBy('fecha', 'desc')), (snapshot) => {
      setFotosAlbum(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubHistorial = onSnapshot(query(collection(db, 'historial_citas'), orderBy('fecha', 'desc')), (snapshot) => {
      setHistorialCitas(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubRuleta = onSnapshot(query(collection(db, 'ruleta_opciones'), orderBy('fecha', 'asc')), async (snapshot) => {
      const fetched = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      if (fetched.length === 0) {
        const iniciales = ["Ir al cine", "Cena romántica", "Paseo nocturno", "Helados", "Quedarnos en casa"];
        for (const texto of iniciales) {
          await addDoc(collection(db, 'ruleta_opciones'), { texto, fecha: new Date().toISOString() });
        }
      } else {
        setOpcionesRuleta(fetched);
      }
    });

    const unsubWishLeo = onSnapshot(query(collection(db, 'wishlist_leo'), orderBy('fecha', 'asc')), (snapshot) => {
      setWishlistLeo(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubWishMaria = onSnapshot(query(collection(db, 'wishlist_maria'), orderBy('fecha', 'asc')), (snapshot) => {
      setWishlistMaria(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubCartas = onSnapshot(query(collection(db, 'cartas_amor'), orderBy('fecha', 'desc')), (snapshot) => {
      setCartas(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubContador = onSnapshot(doc(db, 'estadisticas', 'amor'), (docSnap) => {
      if (docSnap.exists()) { setContadorAmor(docSnap.data().count || 0); }
    });

    const unsubMesas = onSnapshot(query(collection(db, 'boda_mesas'), orderBy('numero', 'asc')), (snapshot) => {
      setMesasBoda(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubIdeasBoda = onSnapshot(query(collection(db, 'boda_ideas'), orderBy('fecha', 'desc')), (snapshot) => {
      setIdeasBoda(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => { 
      unsubAlbum(); unsubHistorial(); unsubRuleta(); unsubWishLeo(); 
      unsubWishMaria(); unsubCartas(); unsubContador(); unsubMesas(); unsubIdeasBoda(); 
    };
  }, []);

  const moveNoButton = () => setNoPosition({ x: (Math.random() * 150) - 75, y: (Math.random() * 150) - 75 });
  
  const handleSiClick = async () => {
    confetti({ particleCount: 300, spread: 100, origin: { y: 0.6 }, colors: ['#8B3A3A', '#D4AF37', '#5C1D24'] });
    try { await setDoc(doc(db, 'estadisticas', 'amor'), { count: increment(1) }, { merge: true }); } 
    catch (error) { console.error(error); }
  };
  
  // --- LÓGICA DE RULETA Y CITAS ---
  const agregarOpcionRuleta = async () => {
    if (nuevaOpcion.trim() !== '') {
      try { await addDoc(collection(db, 'ruleta_opciones'), { texto: nuevaOpcion.trim(), fecha: new Date().toISOString() }); setNuevaOpcion(''); } 
      catch (error) { console.error(error); }
    }
  };
  const eliminarOpcion = async (id) => { try { await deleteDoc(doc(db, 'ruleta_opciones', id)); } catch (error) { console.error(error); } };

  const girarRuleta = () => {
    if (opcionesRuleta.length === 0) return;
    setRuletaGirando(true);
    setCitaElegida('');
    setFechaProgramada('');
    
    const textosOpciones = opcionesRuleta.map(o => o.texto);
    const girosExtra = (Math.floor(Math.random() * 5) + 5) * 360; 
    const gradosAleatorios = Math.floor(Math.random() * 360);
    const rotacionTotal = gradosRuleta + girosExtra + gradosAleatorios;
    setGradosRuleta(rotacionTotal);

    setTimeout(() => {
      const anguloPorOpcion = 360 / textosOpciones.length;
      const gradosNormalizados = (360 - (rotacionTotal % 360)) % 360;
      const indiceGanador = Math.floor(gradosNormalizados / anguloPorOpcion);
      const seleccion = textosOpciones[Math.min(indiceGanador, textosOpciones.length - 1)];
      
      setCitaElegida(seleccion);
      setRuletaGirando(false);
      confetti({ particleCount: 150, spread: 70, colors: ['#8B3A3A', '#D4AF37'] });
    }, 4000);
  };

  const guardarCitaProgramada = async () => {
    if (!citaElegida) return;
    setGuardandoCita(true);
    try {
      await addDoc(collection(db, 'historial_citas'), {
        titulo: citaElegida,
        fecha: new Date().toISOString(),
        fechaCita: fechaProgramada || null,
        realizada: false
      });
      setCitaElegida('');
      setFechaProgramada('');
    } catch (error) {
      console.error("Error al agendar cita:", error);
    } finally {
      setGuardandoCita(false);
    }
  };

  const toggleCitaRealizada = async (cita) => {
    try {
      await updateDoc(doc(db, 'historial_citas', cita.id), {
        realizada: !cita.realizada
      });
      if (!cita.realizada) {
        confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 }, colors: ['#16a34a', '#D4AF37'] });
      }
    } catch (error) {
      console.error("Error al actualizar estado de cita:", error);
    }
  };

  const eliminarCitaHistorial = async (id) => {
    try {
      await deleteDoc(doc(db, 'historial_citas', id));
    } catch (error) {
      console.error("Error al eliminar cita:", error);
    }
  };

  const coloresRuleta = ['#5C1D24', '#7A2E36', '#8B3A3A', '#A34848', '#B85C5C'];
  const anguloPorSlice = opcionesRuleta.length > 0 ? 360 / opcionesRuleta.length : 360;
  const backgroundRuleta = opcionesRuleta.length > 0 
    ? `conic-gradient(${opcionesRuleta.map((_, i) => `${coloresRuleta[i % coloresRuleta.length]} ${i * anguloPorSlice}deg ${(i + 1) * anguloPorSlice}deg`).join(', ')})`
    : '#e5e7eb';

  // --- LÓGICA DE WISHLISTS ---
  const agregarDeseoLeo = async () => {
    if (nuevoDeseoLeo.trim() !== '') {
      try { await addDoc(collection(db, 'wishlist_leo'), { texto: nuevoDeseoLeo.trim(), fecha: new Date().toISOString() }); setNuevoDeseoLeo(''); } 
      catch (error) { console.error(error); }
    }
  };
  const eliminarDeseoLeo = async (id) => { try { await deleteDoc(doc(db, 'wishlist_leo', id)); } catch (error) { console.error(error); } };

  const agregarDeseoMaria = async () => {
    if (nuevoDeseoMaria.trim() !== '') {
      try { await addDoc(collection(db, 'wishlist_maria'), { texto: nuevoDeseoMaria.trim(), fecha: new Date().toISOString() }); setNuevoDeseoMaria(''); } 
      catch (error) { console.error(error); }
    }
  };
  const eliminarDeseoMaria = async (id) => { try { await deleteDoc(doc(db, 'wishlist_maria', id)); } catch (error) { console.error(error); } };

  // --- LÓGICA DE CARTAS DE AMOR ---
  const guardarCarta = async () => {
    if (nuevaCarta.trim() !== '') {
      try {
        await addDoc(collection(db, 'cartas_amor'), {
          de: remitenteEsLeo ? 'Leo' : 'Maria',
          para: remitenteEsLeo ? 'Maria' : 'Leo',
          mensaje: nuevaCarta.trim(),
          fecha: new Date().toISOString()
        });
        setNuevaCarta('');
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 }, colors: ['#D4AF37', '#ffffff'] });
      } catch (error) { console.error(error); }
    }
  };
  const eliminarCarta = async (id) => { try { await deleteDoc(doc(db, 'cartas_amor', id)); setCartaAbierta(null); } catch (error) { console.error(error); } };

  // --- LÓGICA DE CLOUDINARY ---
  const handleSubirArchivo = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setSubiendo(true);
    try {
      for (const file of files) {
        const isVideo = file.type.startsWith('video/');
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${isVideo?'video':'image'}/upload`, { method: 'POST', body: formData });
        const data = await res.json();
        if (data.secure_url) {
          await addDoc(collection(db, 'album_citas'), { url: data.secure_url, tipo: isVideo ? 'video' : 'image', etiqueta: citaElegida || 'Nuestro recuerdo', fecha: new Date().toISOString() });
        }
      }
    } catch (error) { console.error(error); } finally { setSubiendo(false); if(fileInputRef.current) fileInputRef.current.value = ''; }
  };

  // --- LÓGICA DE ORGANIZADOR DE BODA ---
  const agregarMesaBoda = async () => {
    const siguienteNumero = mesasBoda.length > 0 ? Math.max(...mesasBoda.map(m => m.numero)) + 1 : 1;
    try {
      await addDoc(collection(db, 'boda_mesas'), {
        numero: siguienteNumero,
        invitados: []
      });
    } catch (error) { console.error("Error al añadir mesa:", error); }
  };

  const solicitarEliminarMesa = (mesa) => {
    setConfirmacionBoda({
      tipo: 'mesa',
      id: mesa.id,
      numero: mesa.numero,
      cantidadInvitados: mesa.invitados?.length || 0
    });
  };

  const solicitarEliminarInvitado = (indexInvitado, nombreInvitado, numeroMesa) => {
    setConfirmacionBoda({
      tipo: 'invitado',
      index: indexInvitado,
      nombre: nombreInvitado,
      numeroMesa
    });
  };

  const confirmarEliminacionBoda = async () => {
    if (!confirmacionBoda) return;

    if (confirmacionBoda.tipo === 'mesa') {
      try {
        await deleteDoc(doc(db, 'boda_mesas', confirmacionBoda.id));
        if (mesaSeleccionadaId === confirmacionBoda.id) setMesaSeleccionadaId(null);
      } catch (error) { console.error("Error al eliminar mesa:", error); }
    } else if (confirmacionBoda.tipo === 'invitado') {
      const mesa = mesasBoda.find(m => m.id === mesaSeleccionadaId);
      if (mesa) {
        try {
          const nuevosInvitados = mesa.invitados.filter((_, idx) => idx !== confirmacionBoda.index);
          await updateDoc(doc(db, 'boda_mesas', mesa.id), { invitados: nuevosInvitados });
        } catch (error) { console.error("Error al quitar invitado:", error); }
      }
    }

    setConfirmacionBoda(null);
  };

  const agregarInvitadoAMesa = async () => {
    const mesa = mesasBoda.find(m => m.id === mesaSeleccionadaId);
    if (!mesa || !nuevoInvitado.trim()) return;
    if ((mesa.invitados?.length || 0) >= 10) return;

    try {
      const nuevosInvitados = [...(mesa.invitados || []), nuevoInvitado.trim()];
      await updateDoc(doc(db, 'boda_mesas', mesa.id), { invitados: nuevosInvitados });
      setNuevoInvitado('');
    } catch (error) { console.error("Error al agregar invitado:", error); }
  };

  const agregarIdeaBoda = async () => {
    if (!nuevaIdeaTexto.trim()) return;
    try {
      await addDoc(collection(db, 'boda_ideas'), {
        categoria: nuevaIdeaCategoria,
        descripcion: nuevaIdeaTexto.trim(),
        costo: parseFloat(nuevaIdeaCosto) || 0,
        fecha: new Date().toISOString()
      });
      setNuevaIdeaTexto('');
      setNuevaIdeaCosto('');
    } catch (error) { console.error("Error al agregar idea de boda:", error); }
  };

  const eliminarIdeaBoda = async (id) => {
    try { await deleteDoc(doc(db, 'boda_ideas', id)); } catch (error) { console.error(error); }
  };

  // Formatear fecha YYYY-MM-DD sin desfase de zona horaria
  const formatearFechaCita = (fechaStr) => {
    if (!fechaStr) return 'Fecha por definir';
    const [year, month, day] = fechaStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const mesaActiva = mesasBoda.find(m => m.id === mesaSeleccionadaId);
  const totalInvitadosBoda = mesasBoda.reduce((acc, m) => acc + (m.invitados?.length || 0), 0);
  const presupuestoTotalBoda = ideasBoda.reduce((acc, item) => acc + (Number(item.costo) || 0), 0);

  // =========================================================================
  // PANTALLA DE ORGANIZACIÓN DE BODA
  // =========================================================================
  if (vistaActual === 'boda') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF7F2] via-[#F3ECE1] to-[#EAE0D0] flex flex-col items-center py-8 px-4 sm:px-6 font-sans text-stone-800 overflow-x-hidden relative">
        
        {/* MODAL DE CONFIRMACIÓN ANTES DE ELIMINAR MESA O INVITADO */}
        <AnimatePresence>
          {confirmacionBoda && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
              onClick={() => setConfirmacionBoda(null)}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-xs rounded-3xl shadow-2xl p-6 text-center border-2 border-[#D4AF37]/60"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 border border-rose-200">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#5C1D24] mb-2">
                  {confirmacionBoda.tipo === 'mesa'
                    ? `¿Eliminar Mesa ${confirmacionBoda.numero}?`
                    : '¿Quitar invitado?'}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed mb-6">
                  {confirmacionBoda.tipo === 'mesa'
                    ? confirmacionBoda.cantidadInvitados > 0
                      ? `Esta mesa tiene ${confirmacionBoda.cantidadInvitados} ${confirmacionBoda.cantidadInvitados === 1 ? 'invitado asignado' : 'invitados asignados'}. Si la eliminas, se perderá su registro.`
                      : 'Se quitará esta mesa del mapa de asientos.'
                    : `¿Seguro que deseas quitar a "${confirmacionBoda.nombre}" de la Mesa ${confirmacionBoda.numero}?`}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setConfirmacionBoda(null)}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmarEliminacionBoda}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow transition-colors"
                  >
                    Sí, eliminar
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL PARA AÑADIR LOS 10 INVITADOS POR MESA */}
        <AnimatePresence>
          {mesaActiva && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
              onClick={() => { setMesaSeleccionadaId(null); setConfirmacionBoda(null); }}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}
                className="bg-white w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-3xl shadow-2xl p-6 relative border border-[#D4AF37]/50"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-4">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-[#5C1D24]">Mesa {mesaActiva.numero}</h3>
                    <p className="text-xs text-[#8B3A3A] font-medium">
                      Invitados: {mesaActiva.invitados?.length || 0} / 10 lugares
                    </p>
                  </div>
                  <button onClick={() => { setMesaSeleccionadaId(null); setConfirmacionBoda(null); }} className="text-stone-400 hover:text-[#5C1D24] bg-stone-100 rounded-full p-1.5">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {(mesaActiva.invitados?.length || 0) < 10 ? (
                  <div className="flex bg-stone-50 rounded-full p-1 border border-stone-200 shadow-inner mb-4">
                    <input 
                      type="text" 
                      value={nuevoInvitado} 
                      onChange={(e) => setNuevoInvitado(e.target.value)} 
                      onKeyPress={(e) => e.key === 'Enter' && agregarInvitadoAMesa()} 
                      placeholder="Nombre del invitado..." 
                      className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-stone-700" 
                    />
                    <button onClick={agregarInvitadoAMesa} className="bg-[#8B3A3A] hover:bg-[#5C1D24] text-white p-2 rounded-full transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="bg-amber-50 text-amber-800 text-xs font-bold text-center py-2 px-3 rounded-xl mb-4 border border-amber-200">
                    ¡Mesa completa (10/10 invitados)!
                  </div>
                )}

                <div className="space-y-2 mb-6">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const invitado = mesaActiva.invitados?.[idx];
                    return (
                      <div key={idx} className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm ${invitado ? 'bg-[#FAF7F2] border-[#D4AF37]/40' : 'bg-stone-50/50 border-dashed border-stone-200'}`}>
                        <div className="flex items-center gap-2.5 truncate">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${invitado ? 'bg-[#5C1D24] text-white' : 'bg-stone-200 text-stone-500'}`}>
                            {idx + 1}
                          </span>
                          <span className={`truncate ${invitado ? 'font-semibold text-stone-800' : 'text-stone-400 italic text-xs'}`}>
                            {invitado || 'Lugar disponible'}
                          </span>
                        </div>
                        {invitado && (
                          <button 
                            onClick={() => solicitarEliminarInvitado(idx, invitado, mesaActiva.numero)} 
                            className="text-stone-400 hover:text-rose-600 p-1"
                            title="Quitar invitado"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button 
                  onClick={() => solicitarEliminarMesa(mesaActiva)}
                  className="w-full py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar Mesa {mesaActiva.numero}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full max-w-md space-y-8">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setVistaActual('inicio')} 
              className="bg-white/90 hover:bg-white text-[#5C1D24] px-4 py-2 rounded-full shadow-sm border border-[#D4AF37]/40 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" /> Regresar
            </button>
            <span className="text-xs font-bold text-[#8B3A3A] bg-white/70 px-3 py-1.5 rounded-full border border-[#8B3A3A]/20">
              💍 Planes de Boda
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 text-center border border-[#D4AF37]/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#5C1D24] via-[#D4AF37] to-[#8B3A3A]"></div>
            <Crown className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
            <h1 className="text-3xl font-extrabold text-[#5C1D24] font-serif">Leo & Maria</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8B3A3A] font-bold mt-1">Organizador de Nuestra Boda</p>
            
            <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-stone-100">
              <div className="bg-[#FAF7F2] p-3 rounded-2xl border border-stone-200/80">
                <p className="text-[11px] text-stone-500 font-medium">Invitados asignados</p>
                <p className="text-xl font-black text-[#5C1D24] font-serif mt-0.5">{totalInvitadosBoda} <span className="text-xs font-normal text-stone-400">personas</span></p>
              </div>
              <div className="bg-[#FAF7F2] p-3 rounded-2xl border border-stone-200/80">
                <p className="text-[11px] text-stone-500 font-medium">Presupuesto estimado</p>
                <p className="text-xl font-black text-[#8B3A3A] font-serif mt-0.5">${presupuestoTotalBoda.toLocaleString('es-MX')}</p>
              </div>
            </div>
          </div>

          {/* CROQUIS DE DISTRIBUCIÓN DE MESAS */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 border border-[#8B3A3A]/20">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-extrabold text-[#5C1D24] font-serif">Mapa de Asientos</h2>
              <button 
                onClick={agregarMesaBoda}
                className="bg-gradient-to-r from-[#8B3A3A] to-[#5C1D24] text-white px-3.5 py-2 rounded-full text-xs font-bold shadow hover:shadow-md active:scale-95 transition-all flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Añadir Mesa
              </button>
            </div>
            <p className="text-xs text-stone-500 mb-6">Haz clic en cualquier mesa (10 personas) para añadir o ver sus invitados.</p>

            <div className="bg-[#FAF7F2] border-2 border-[#D4AF37]/40 rounded-2xl p-4 relative">
              <div className="w-48 mx-auto bg-gradient-to-r from-[#5C1D24] to-[#8B3A3A] text-white text-center py-2 px-4 rounded-xl shadow-md border border-[#D4AF37] mb-4">
                <p className="text-[10px] uppercase tracking-widest text-[#F3ECE1]">Mesa de los Novios</p>
                <p className="font-serif font-bold text-sm">Leo & Maria</p>
              </div>

              <div className="w-40 h-20 mx-auto border-2 border-dashed border-[#8B3A3A]/30 bg-white/80 rounded-xl flex flex-col items-center justify-center mb-6 shadow-inner">
                <Sparkles className="w-4 h-4 text-[#D4AF37] mb-1" />
                <span className="font-serif text-xs font-bold text-stone-500 uppercase tracking-wider">Pista de Baile</span>
              </div>

              {mesasBoda.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-xs text-stone-400 italic">Aún no hay mesas agregadas. Presiona "+ Añadir Mesa".</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 pt-2">
                  {mesasBoda.map((mesa) => {
                    const ocupados = mesa.invitados?.length || 0;
                    const llena = ocupados >= 10;
                    return (
                      <motion.button
                        key={mesa.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setMesaSeleccionadaId(mesa.id)}
                        className="flex flex-col items-center group"
                      >
                        <div className={`w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-md border-2 transition-all relative ${
                          llena 
                            ? 'bg-[#5C1D24] text-white border-[#D4AF37]' 
                            : 'bg-white text-[#5C1D24] border-[#8B3A3A]/40 group-hover:border-[#5C1D24]'
                        }`}>
                          <span className="font-serif font-bold text-xs">Mesa {mesa.numero}</span>
                          <span className={`text-[10px] mt-0.5 flex items-center gap-0.5 font-semibold ${llena ? 'text-[#D4AF37]' : 'text-stone-400'}`}>
                            <Users className="w-3 h-3" /> {ocupados}/10
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* SUGERENCIAS Y PRESUPUESTO */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 border border-[#8B3A3A]/20">
            <h2 className="text-2xl font-extrabold text-[#5C1D24] mb-1 font-serif flex items-center gap-2">
              <Flower2 className="w-6 h-6 text-[#8B3A3A]" /> Sugerencias y Presupuestos
            </h2>
            <p className="text-xs text-stone-500 mb-5">Anoten ideas como flores rojas, música o detalles y su costo estimado.</p>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200 space-y-3 mb-6">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Categoría</label>
                <select 
                  value={nuevaIdeaCategoria} 
                  onChange={(e) => setNuevaIdeaCategoria(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700 outline-none focus:border-[#8B3A3A]"
                >
                  <option value="Flores y Decoración">🌹 Flores y Decoración</option>
                  <option value="Música y Ambiente">🎶 Música y Ambiente</option>
                  <option value="Salón y Banquete">🍽️ Salón y Banquete</option>
                  <option value="Vestuario y Anillos">💍 Vestuario y Anillos</option>
                  <option value="Foto y Video">📸 Foto y Video</option>
                  <option value="Otros Detalles">✨ Otros Detalles</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={nuevaIdeaTexto} 
                  onChange={(e) => setNuevaIdeaTexto(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && agregarIdeaBoda()}
                  placeholder="Ej. Arreglos de flores rojas..." 
                  className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-700 outline-none focus:border-[#8B3A3A]"
                />
                <div className="relative w-28">
                  <DollarSign className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="number" 
                    value={nuevaIdeaCosto} 
                    onChange={(e) => setNuevaIdeaCosto(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && agregarIdeaBoda()}
                    placeholder="Costo" 
                    className="w-full bg-white border border-stone-200 rounded-xl pl-7 pr-2 py-2 text-xs text-stone-700 outline-none focus:border-[#8B3A3A]"
                  />
                </div>
              </div>

              <button 
                onClick={agregarIdeaBoda}
                disabled={!nuevaIdeaTexto.trim()}
                className="w-full bg-[#8B3A3A] hover:bg-[#5C1D24] text-white py-2.5 rounded-xl font-bold text-xs shadow transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" /> Añadir Sugerencia
              </button>
            </div>

            {ideasBoda.length === 0 ? (
              <p className="text-xs text-stone-400 italic text-center py-3">Aún no hay sugerencias registradas.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {ideasBoda.map((idea) => (
                  <div key={idea.id} className="bg-[#FAF7F2] p-3 rounded-xl border border-stone-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B3A3A] block">
                        {idea.categoria}
                      </span>
                      <p className="text-xs font-semibold text-stone-800 truncate">{idea.descripcion}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="bg-white text-[#5C1D24] font-bold text-xs px-2.5 py-1 rounded-lg border border-[#D4AF37]/40">
                        ${Number(idea.costo || 0).toLocaleString('es-MX')}
                      </span>
                      <button onClick={() => eliminarIdeaBoda(idea.id)} className="text-stone-400 hover:text-rose-600 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PANTALLA PRINCIPAL
  // =========================================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF7F2] via-[#F3ECE1] to-[#EAE0D0] flex flex-col items-center py-10 px-4 sm:px-6 font-sans text-stone-800 overflow-x-hidden relative">
      
      {/* --- MODAL DE CARTA ABIERTA --- */}
      <AnimatePresence>
        {cartaAbierta && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setCartaAbierta(null)}
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50, rotateX: 45 }} animate={{ scale: 1, y: 0, rotateX: 0 }} exit={{ scale: 0.8, y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="bg-[#FAF7F2] w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-lg shadow-2xl p-6 relative border border-[#D4AF37]/40 flex flex-col"
              style={{ backgroundImage: "radial-gradient(#d7d7d7 1px, transparent 1px)", backgroundSize: "20px 20px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setCartaAbierta(null)} className="absolute top-3 right-3 text-stone-400 hover:text-[#5C1D24] bg-[#FAF7F2] rounded-full p-1"><X className="w-6 h-6" /></button>
              
              <div className="border-b border-[#D4AF37]/30 pb-3 mb-4 mt-2 text-center shrink-0">
                <h4 className="font-serif text-[#5C1D24] text-lg font-bold">De: {cartaAbierta.de}</h4>
                <h5 className="font-serif text-[#8B3A3A] text-sm">Para: {cartaAbierta.para}</h5>
              </div>
              
              <p className="font-serif text-stone-700 text-lg leading-relaxed whitespace-pre-wrap italic mb-6">
                "{cartaAbierta.mensaje}"
              </p>
              
              <div className="flex justify-between items-center text-xs text-stone-400 border-t border-stone-200 pt-4 mt-auto shrink-0">
                <span>{new Date(cartaAbierta.fecha).toLocaleDateString()}</span>
                <button onClick={() => eliminarCarta(cartaAbierta.id)} className="text-rose-400 hover:text-rose-600 flex items-center gap-1 bg-white px-2 py-1 rounded-md shadow-sm border border-stone-100">
                  <Trash2 className="w-3 h-3"/> Borrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-md space-y-12">
        
        {/* SECCIÓN 1: NUESTRA HISTORIA */}
        <FadeInSection>
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl p-8 text-center border border-[#D4AF37]/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#8B3A3A] via-[#D4AF37] to-[#5C1D24]"></div>
            <h1 className="text-xs uppercase tracking-[0.2em] text-[#8B3A3A] font-bold mb-2">Todo comenzó un</h1>
            <h2 className="text-3xl font-extrabold text-[#5C1D24] mb-6 drop-shadow-sm font-serif">7 de Enero, 2023</h2>
            <div className="w-full h-72 bg-stone-100 rounded-2xl overflow-hidden shadow-inner mb-6 relative border border-stone-200">
              <img src="/IMG-20230107-WA0017.jpg" alt="Donde empezó todo" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
            </div>
            <h1 className="text-xs uppercase tracking-[0.2em] text-[#8B3A3A] font-bold mb-2">Llevamos juntos</h1>
            <div className="text-2xl sm:text-3xl text-[#5C1D24] font-black font-serif">
              {timeTogether.years} años, {timeTogether.months} meses <br/> <span className="text-[#8B3A3A]">& {timeTogether.days} días</span>
            </div>
          </div>
        </FadeInSection>

        {/* NUEVA SECCIÓN ROMÁNTICA: PLANES DE BODA */}
        <FadeInSection>
          <div className="bg-gradient-to-br from-[#5C1D24] via-[#7A2E36] to-[#8B3A3A] rounded-3xl shadow-2xl p-8 text-center text-white border-2 border-[#D4AF37]/60 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 opacity-10">
              <Heart className="w-32 h-32 text-white" fill="currentColor" />
            </div>
            <Crown className="w-9 h-9 text-[#D4AF37] mx-auto mb-3 animate-pulse" />
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#F3ECE1] font-bold">Nuestro Siguiente Capítulo</span>
            <h2 className="text-3xl font-extrabold font-serif mt-1 mb-3 text-white">¡Nos Vamos a Casar!</h2>
            <p className="text-sm text-[#FAF7F2]/90 font-serif italic mb-6 leading-relaxed">
              "De aquel 7 de enero hasta el altar... planeemos juntos cada mesa, cada flor y cada detalle de nuestra boda."
            </p>
            <button 
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setVistaActual('boda');
              }}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E5C158] text-[#5C1D24] py-4 px-6 rounded-2xl font-black text-base tracking-wide shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" /> Organizar Nuestra Boda
            </button>
          </div>
        </FadeInSection>

        {/* SECCIÓN 2: BUZÓN DE AMOR */}
        <FadeInSection>
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 sm:p-8 border border-[#8B3A3A]/20">
            <h2 className="text-3xl font-extrabold text-[#5C1D24] mb-2 font-serif text-center flex items-center justify-center gap-2">
              <Mail className="w-7 h-7 text-[#8B3A3A]" /> Buzón de Amor
            </h2>
            <p className="text-sm text-center text-stone-500 mb-8">Escribe una carta sorpresa para tu persona favorita.</p>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200 shadow-sm mb-6">
              <div className="flex items-center justify-center gap-4 mb-4 pb-4 border-b border-stone-200">
                <div className={`text-sm font-bold w-16 text-right ${remitenteEsLeo ? 'text-[#5C1D24]' : 'text-[#8B3A3A]'}`}>
                  De: {remitenteEsLeo ? 'Leo' : 'Maria'}
                </div>
                <button onClick={() => setRemitenteEsLeo(!remitenteEsLeo)} className="bg-white border border-[#D4AF37]/50 p-2 rounded-full shadow-sm hover:scale-110 active:scale-95 transition-transform">
                  <ArrowLeftRight className="w-4 h-4 text-[#D4AF37]" />
                </button>
                <div className={`text-sm font-bold w-16 text-left ${!remitenteEsLeo ? 'text-[#5C1D24]' : 'text-[#8B3A3A]'}`}>
                  Para: {remitenteEsLeo ? 'Maria' : 'Leo'}
                </div>
              </div>

              <textarea 
                value={nuevaCarta} 
                onChange={(e) => setNuevaCarta(e.target.value)} 
                placeholder="Escribe lo que sientes aquí..." 
                className="w-full bg-transparent resize-none h-28 outline-none text-stone-700 font-serif italic"
              ></textarea>
              
              <button 
                onClick={guardarCarta} 
                disabled={!nuevaCarta.trim()}
                className="w-full mt-2 bg-[#8B3A3A] hover:bg-[#5C1D24] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Mail className="w-4 h-4" /> Sellar y Enviar
              </button>
            </div>

            <div className="mt-8">
              <h3 className="text-sm font-bold text-[#5C1D24] mb-3 uppercase tracking-wider text-center">Cartas Recibidas</h3>
              {cartas.length === 0 ? (
                <p className="text-xs text-stone-400 italic text-center">El buzón está vacío.</p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {cartas.map((carta) => (
                    <motion.div 
                      key={carta.id} 
                      whileHover={{ y: -5 }}
                      onClick={() => setCartaAbierta(carta)}
                      className="bg-[#F3ECE1] border border-[#D4AF37]/40 rounded-lg p-3 flex flex-col items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md transition-shadow relative"
                    >
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10">
                        <Heart className="w-10 h-10 text-[#8B3A3A]" fill="currentColor" />
                      </div>
                      <MailOpen className="w-6 h-6 text-[#5C1D24] z-10" />
                      <span className="text-[10px] font-bold text-[#8B3A3A] z-10">De: {carta.de}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </FadeInSection>

        {/* SECCIÓN 3: RULETA, PROGRAMADOR E HISTORIAL CON CHECK */}
        <FadeInSection>
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 sm:p-8 text-center border border-[#8B3A3A]/20">
            <h2 className="text-3xl font-extrabold text-[#5C1D24] mb-2 font-serif">Nuestra Ruleta</h2>
            <p className="text-sm text-stone-500 mb-8">Agrega opciones, gira y agenda nuestra próxima cita.</p>
            
            <div className="relative w-64 h-64 mx-auto mb-10">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-[#5C1D24] drop-shadow-lg"></div>
              </div>
              
              <div className="w-full h-full rounded-full border-4 border-[#F3ECE1] shadow-2xl overflow-hidden relative" style={{ background: backgroundRuleta, transform: `rotate(${gradosRuleta}deg)`, transition: ruletaGirando ? 'transform 4s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none' }}>
                {opcionesRuleta.map((opcion, i) => {
                  const rotacionTexto = (i * anguloPorSlice) + (anguloPorSlice / 2);
                  return (
                    <div key={opcion.id} className="absolute top-1/2 left-1/2 w-[50%] h-0 origin-left flex items-center justify-start pointer-events-none" style={{ transform: `translateY(-50%) rotate(${rotacionTexto - 90}deg)` }}>
                      <span className="ml-4 text-white font-bold drop-shadow-md text-sm truncate max-w-[80px]">{opcion.texto}</span>
                    </div>
                  );
                })}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-inner border-4 border-[#8B3A3A]/30 z-10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#8B3A3A]" />
                </div>
              </div>
            </div>

            <div className="mb-6 space-y-2">
              <div className="flex bg-stone-50 rounded-full p-1 border border-stone-200 shadow-inner">
                <input type="text" value={nuevaOpcion} onChange={(e) => setNuevaOpcion(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && agregarOpcionRuleta()} placeholder="Ej. Ir por tacos..." className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-stone-700" />
                <button onClick={agregarOpcionRuleta} className="bg-[#8B3A3A] hover:bg-[#5C1D24] text-white p-2 rounded-full transition-colors flex items-center justify-center"><Plus className="w-5 h-5" /></button>
              </div>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {opcionesRuleta.map((opc) => (
                  <span key={opc.id} className="bg-[#F3ECE1] text-[#5C1D24] text-xs py-1 px-3 rounded-full border border-[#8B3A3A]/20 flex items-center gap-1 font-medium">
                    {opc.texto} <button onClick={() => eliminarOpcion(opc.id)} className="text-stone-400 hover:text-[#8B3A3A]"><Trash2 className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>

            {/* PANEL DE RESULTADO Y PROGRAMACIÓN DE FECHA */}
            <AnimatePresence>
              {citaElegida && (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }} 
                  animate={{ scale: 1, opacity: 1 }} 
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-gradient-to-br from-[#FAF7F2] to-[#F3ECE1] p-5 rounded-2xl mb-6 shadow-md border border-[#D4AF37]/50 text-center"
                >
                  <p className="text-xs uppercase tracking-widest text-[#8B3A3A] font-bold mb-1">Cita Seleccionada</p>
                  <h3 className="text-[#5C1D24] font-black text-2xl font-serif mb-4">🎉 ¡{citaElegida}!</h3>
                  
                  <div className="bg-white p-3 rounded-xl border border-stone-200 mb-3 text-left">
                    <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
                      <CalendarPlus className="w-4 h-4 text-[#8B3A3A]" /> Programar para el día (opcional):
                    </label>
                    <input 
                      type="date" 
                      value={fechaProgramada} 
                      onChange={(e) => setFechaProgramada(e.target.value)}
                      className="w-full text-sm text-stone-700 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 outline-none focus:border-[#8B3A3A]"
                    />
                  </div>

                  <button 
                    onClick={guardarCitaProgramada}
                    disabled={guardandoCita}
                    className="w-full bg-[#5C1D24] hover:bg-[#8B3A3A] text-white py-2.5 rounded-xl font-bold text-sm shadow transition-colors flex items-center justify-center gap-2"
                  >
                    {guardandoCita ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
                    {fechaProgramada ? 'Agendar en nuestro historial' : 'Guardar sin fecha definida'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <button onClick={girarRuleta} disabled={ruletaGirando || opcionesRuleta.length === 0} className="w-full bg-gradient-to-r from-[#8B3A3A] to-[#5C1D24] text-white py-4 rounded-2xl font-black tracking-wide text-lg shadow-lg hover:shadow-xl active:scale-95 transition-all disabled:opacity-50">
              {ruletaGirando ? 'GIRANDO...' : 'GIRAR RULETA'}
            </button>

            {/* HISTORIAL DE CITAS CON CHECK DE REALIZADA */}
            <div className="mt-10 pt-6 border-t border-stone-200 text-left">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-[#5C1D24] flex items-center gap-2 font-serif">
                  <Clock className="w-5 h-5 text-[#8B3A3A]" /> Historial de Citas
                </h3>
                <span className="text-[11px] font-medium text-stone-400">
                  {historialCitas.filter(c => c.realizada).length}/{historialCitas.length} realizadas
                </span>
              </div>

              {historialCitas.length === 0 ? (
                <p className="text-xs text-stone-400 italic text-center py-2">Aún no hay citas sorteadas.</p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {historialCitas.map((cita) => (
                    <div 
                      key={cita.id} 
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        cita.realizada 
                          ? 'bg-emerald-50/60 border-emerald-200/80' 
                          : 'bg-[#FAF7F2] border-stone-200'
                      }`}
                    >
                      <button 
                        onClick={() => toggleCitaRealizada(cita)}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 group"
                        title={cita.realizada ? "Marcar como pendiente" : "Marcar como realizada"}
                      >
                        {cita.realizada ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-stone-300 group-hover:text-[#8B3A3A] shrink-0 transition-colors" />
                        )}
                        <div className="truncate">
                          <p className={`text-xs font-bold truncate ${cita.realizada ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                            {cita.titulo}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                            <span className={`flex items-center gap-1 font-medium ${cita.realizada ? 'text-emerald-600' : 'text-[#8B3A3A]'}`}>
                              <Calendar className="w-3 h-3" />
                              {cita.fechaCita ? `Para: ${formatearFechaCita(cita.fechaCita)}` : `Sorteada: ${new Date(cita.fecha).toLocaleDateString()}`}
                            </span>
                            {cita.realizada && (
                              <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded font-bold">
                                ¡Realizada!
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <button 
                        onClick={() => eliminarCitaHistorial(cita.id)} 
                        className="text-stone-300 hover:text-rose-500 p-1 shrink-0 transition-colors"
                        title="Eliminar cita"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </FadeInSection>

        {/* SECCIÓN 4: WISHLISTS */}
        <FadeInSection>
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl p-6 sm:p-8 border border-[#8B3A3A]/20">
            <h2 className="text-3xl font-extrabold text-[#5C1D24] mb-2 font-serif text-center flex items-center justify-center gap-2">
              <Gift className="w-7 h-7 text-[#D4AF37]" /> Listas de Deseos
            </h2>
            <p className="text-sm text-center text-stone-500 mb-8">Ideas de regalitos para consentirnos.</p>
            
            <div className="grid grid-cols-1 gap-8">
              <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-stone-200 shadow-sm">
                <h3 className="text-lg font-bold text-[#8B3A3A] mb-4 font-serif text-center border-b border-stone-200 pb-2">Para consentir a Maria</h3>
                <div className="flex bg-white rounded-full p-1 border border-stone-200 shadow-inner mb-4">
                  <input type="text" value={nuevoDeseoMaria} onChange={(e) => setNuevoDeseoMaria(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && agregarDeseoMaria()} placeholder="Ej. Un ramo de rosas..." className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-stone-700" />
                  <button onClick={agregarDeseoMaria} className="bg-[#8B3A3A] hover:bg-[#5C1D24] text-white p-2 rounded-full transition-colors flex items-center justify-center"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {wishlistMaria.length === 0 ? <p className="text-xs text-stone-400 italic text-center">Sin ideas aún.</p> : wishlistMaria.map((deseo) => (
                    <div key={deseo.id} className="bg-white p-3 rounded-xl border border-stone-100 flex items-center justify-between text-sm shadow-sm">
                      <span className="text-stone-700 font-medium">{deseo.texto}</span>
                      <button onClick={() => eliminarDeseoMaria(deseo.id)} className="text-stone-400 hover:text-[#8B3A3A] p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#F3ECE1] p-5 rounded-2xl border border-[#D4AF37]/30 shadow-sm">
                <h3 className="text-lg font-bold text-[#5C1D24] mb-4 font-serif text-center border-b border-stone-300 pb-2">Para consentir a Leo</h3>
                <div className="flex bg-white rounded-full p-1 border border-stone-200 shadow-inner mb-4">
                  <input type="text" value={nuevoDeseoLeo} onChange={(e) => setNuevoDeseoLeo(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && agregarDeseoLeo()} placeholder="Ej. Tarjeta de regalo..." className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-stone-700" />
                  <button onClick={agregarDeseoLeo} className="bg-[#5C1D24] hover:bg-[#8B3A3A] text-white p-2 rounded-full transition-colors flex items-center justify-center"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {wishlistLeo.length === 0 ? <p className="text-xs text-stone-400 italic text-center">Sin ideas aún.</p> : wishlistLeo.map((deseo) => (
                    <div key={deseo.id} className="bg-white p-3 rounded-xl border border-stone-100 flex items-center justify-between text-sm shadow-sm">
                      <span className="text-stone-700 font-medium">{deseo.texto}</span>
                      <button onClick={() => eliminarDeseoLeo(deseo.id)} className="text-stone-400 hover:text-[#5C1D24] p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeInSection>

        {/* SECCIÓN 5: ÁLBUM ETERNO */}
        <FadeInSection>
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl p-6 sm:p-8 border border-[#8B3A3A]/20">
            <h3 className="text-2xl font-extrabold text-[#5C1D24] mb-2 flex items-center justify-center gap-2 font-serif"><ImageIcon className="w-7 h-7 text-[#8B3A3A]" /> Álbum Eterno</h3>
            <p className="text-sm text-center text-stone-500 mb-6">Sube fotos o videos de nuestras citas.</p>
            <input type="file" accept="image/*,video/*" multiple className="hidden" ref={fileInputRef} onChange={handleSubirArchivo} />
            <button onClick={() => fileInputRef.current.click()} disabled={subiendo} className="w-full bg-[#FAF7F2] border-2 border-dashed border-[#8B3A3A]/40 text-[#8B3A3A] font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#F3ECE1] transition-colors">
              {subiendo ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />} {subiendo ? 'Guardando...' : 'Subir un recuerdo'}
            </button>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {fotosAlbum.map((item) => (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} key={item.id} className="relative group aspect-square">
                  {item.tipo === 'video' ? <video src={item.url} controls className="w-full h-full object-cover rounded-xl shadow-md" /> : <img src={item.url} alt="Recuerdo" className="w-full h-full object-cover rounded-xl shadow-md" loading="lazy" />}
                  <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition">{item.etiqueta}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeInSection>

        {/* SECCIÓN 6: BOTÓN ESCURRIDIZO Y CONTADOR */}
        <FadeInSection>
          <div className="text-center py-10">
            <h2 className="text-3xl font-extrabold text-[#5C1D24] mb-10 drop-shadow-sm font-serif">¿Me amas?</h2>
            
            <div className="flex justify-center items-center h-24 relative w-full max-w-[280px] mx-auto">
              <button onClick={handleSiClick} className="bg-gradient-to-r from-[#8B3A3A] to-[#5C1D24] text-white px-10 py-3 rounded-full font-bold shadow-lg hover:shadow-xl active:scale-95 transition-transform z-10 text-lg">
                ¡Sí!
              </button>
              <motion.button animate={{ x: noPosition.x, y: noPosition.y }} onMouseEnter={moveNoButton} onClick={moveNoButton} onTouchStart={moveNoButton} className="bg-white text-stone-400 px-8 py-3 rounded-full absolute ml-32 shadow-sm font-semibold border border-stone-200">
                No
              </motion.button>
            </div>

            {contadorAmor > 0 && (
              <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 text-sm font-medium text-[#8B3A3A] bg-white/60 py-2 px-5 rounded-full inline-block border border-[#D4AF37]/30 shadow-sm backdrop-blur-sm">
                Me has dicho que sí <span className="font-bold text-[#5C1D24] text-lg mx-1">{contadorAmor}</span> {contadorAmor === 1 ? 'vez' : 'veces'} ❤️
              </motion.p>
            )}

          </div>
        </FadeInSection>
        
        <footer className="text-center pb-8 text-[#8B3A3A]/80 text-sm font-medium">
          <p>Hecho con amor, por todo lo que somos.</p>
          <p className="mt-1 font-bold">Leonardo ("bebe")</p>
          <p className="mt-1 font-bold">Desarrollado por TecnoFroy Dev®</p>
        </footer>

      </div>
    </div>
  );
};

export default App;

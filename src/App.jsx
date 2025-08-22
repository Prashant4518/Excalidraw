import React, { useRef, useState, useEffect } from "react";
import Nav from "./Nav";

const TOOLS = {
  PENCIL: "pencil",
  RECTANGLE: "rectangle",
  ARROW: "arrow",
  TEXT: "text",
  ERASER: "eraser",
};

const ERASER_RADIUS = 10;

const App = () => {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  const [tool, setTool] = useState(TOOLS.PENCIL);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [elements, setElements] = useState([]);
  const [currentPath, setCurrentPath] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - 60;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 1;
    ctx.strokeStyle = "black";
    ctxRef.current = ctx;
    redrawAll();
  }, []);

  useEffect(() => {
    redrawAll();
  }, [elements]);

  const getMousePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getMousePos(e);

    if (tool === TOOLS.TEXT) {
      const text = prompt("Enter text:");
      if (text) {
        setElements((prev) => [...prev, { type: "text", x, y, text }]);
      }
      return;
    }

    setIsDrawing(true);
    setStartPos({ x, y });

    if (tool === TOOLS.PENCIL) {
      setCurrentPath([{ x, y }]);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const { x, y } = getMousePos(e);

    if (tool === TOOLS.ERASER) {
      eraseAtPoint(x, y);
      redrawAll();
      return;
    }

    if (tool === TOOLS.PENCIL) {
      setCurrentPath((prev) => {
        const newPoints = [...prev, { x, y }];
        drawLineSegment(prev[prev.length - 1], { x, y });
        return newPoints;
      });
    } else {
      redrawAll();
      drawPreviewShape(startPos, { x, y }, tool);
    }
  };

  const handleMouseUp = (e) => {
    if (!isDrawing) return;
    const { x, y } = getMousePos(e);
    setIsDrawing(false);

    if (tool === TOOLS.PENCIL) {
      setElements((prev) => [...prev, { type: "pencil", points: currentPath }]);
      setCurrentPath([]);
    } else if (tool === TOOLS.RECTANGLE || tool === TOOLS.ARROW) {
      setElements((prev) => [
        ...prev,
        { type: tool, start: startPos, end: { x, y } },
      ]);
    }
  };

  const eraseAtPoint = (x, y) => {
    setElements((prevElements) => {
      const newElements = [];

      prevElements.forEach((el) => {
        if (el.type === "pencil") {
          // Remove points close to (x,y), split into subpaths
          const remainingPoints = [];
          let subPath = [];

          el.points.forEach((pt) => {
            const dist = Math.hypot(pt.x - x, pt.y - y);
            if (dist > ERASER_RADIUS) {
              subPath.push(pt);
            } else {
              // if subPath has points, save it and start a new one
              if (subPath.length >= 1) remainingPoints.push(subPath);
              subPath = [];
            }
          });
          if (subPath.length > 1) remainingPoints.push(subPath);

          // Add all remaining subPaths as separate pencil elements
          remainingPoints.forEach((path) => {
            newElements.push({ type: "pencil", points: path });
          });
        } else if (el.type === "rectangle" || el.type === "arrow" || el.type === "text") {
          // Erase if point within element bounds + buffer
          if (!pointInElement(x, y, el)) {
            newElements.push(el);
          }
        } else {
          newElements.push(el);
        }
      });

      return newElements;
    });
  };

  const pointInElement = (x, y, el) => {
    const buffer = ERASER_RADIUS;
    if (el.type === "text") {
      return (
        x >= el.x - buffer &&
        x <= el.x + el.text.length * 10 + buffer &&
        y >= el.y - 16 - buffer &&
        y <= el.y + buffer
      );
    } else if (el.start && el.end) {
      return (
        x >= Math.min(el.start.x, el.end.x) - buffer &&
        x <= Math.max(el.start.x, el.end.x) + buffer &&
        y >= Math.min(el.start.y, el.end.y) - buffer &&
        y <= Math.max(el.start.y, el.end.y) + buffer
      );
    }
    return false;
  };

  const drawLineSegment = (from, to) => {
    if (!from || !to) return;
    const ctx = ctxRef.current;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const drawArrow = (ctx, start, end) => {
    const headLength = 10;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(
      end.x - headLength * Math.cos(angle - Math.PI / 6),
      end.y - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(
      end.x - headLength * Math.cos(angle + Math.PI / 6),
      end.y - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
  };

  const drawPreviewShape = (start, end, toolType) => {
    const ctx = ctxRef.current;
    ctx.save();
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = "#999";

    if (toolType === TOOLS.RECTANGLE) {
      ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else if (toolType === TOOLS.ARROW) {
      drawArrow(ctx, start, end);
    }

    ctx.restore();
  };

  const redrawAll = () => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    elements.forEach((el) => {
      if (el.type === "pencil") {
        ctx.beginPath();
        el.points.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      } else if (el.type === "rectangle") {
        ctx.strokeRect(
          el.start.x,
          el.start.y,
          el.end.x - el.start.x,
          el.end.y - el.start.y
        );
      } else if (el.type === "arrow") {
        drawArrow(ctx, el.start, el.end);
      } else if (el.type === "text") {
        ctx.font = "16px Arial";
        ctx.fillText(el.text, el.x, el.y);
      }
    });
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Nav setTool={setTool} />
      <canvas
        ref={canvasRef}
        style={{ border: "1px solid #ccc", cursor: "crosshair" }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
    </div>
  );
};

export default App;

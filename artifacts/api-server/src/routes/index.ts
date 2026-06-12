import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import explainRouter from "./explain";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);
router.use(explainRouter);

export default router;

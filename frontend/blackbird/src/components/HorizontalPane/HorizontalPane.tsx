import './HorizontalPane.css';

interface HorizontalPaneContainerProps {
	children: React.ReactNode;
}

export function HorizontalPaneContainer({children} : HorizontalPaneContainerProps) {
	return (
		<div className="horizontal-pane-container">
			{children}
		</div>
	);
}

interface HorizontalPaneProps {
	title: string;
	children: React.ReactNode;
}

export function HorizontalPane({title, children} : HorizontalPaneProps) {
	return (
		<div className="horizontal-pane">
			<div className="horizontal-pane-title-container">
				<label className="horizontal-pane-title">{title}</label>
			</div>
			{children}
		</div>
	)
}

interface HorizontalLeftPaneProps {
	title: string;
	children: React.ReactNode;
}

export function HorizontalLeftPane({title, children} : HorizontalLeftPaneProps) {
	return (
		<div className="horizontal-left-pane">
			<div className="horizontal-pane-title-container">
				<label className="horizontal-pane-title">{title}</label>
			</div>
			{children}
		</div>
	)
}

interface HorizontalRightPaneProps {
	title: string;
	children: React.ReactNode;
}

export function HorizontalRightPane({title, children} : HorizontalRightPaneProps) {
	return (
		<div className="horizontal-right-pane">
			<div className="horizontal-pane-title-container">
				<label className="horizontal-pane-title">{title}</label>
			</div>
			{children}
		</div>
	)
}
